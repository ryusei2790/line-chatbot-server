/**
 * LINE Webhook API
 * LINE Platform からのメッセージを受信し、Dify に送信して応答を返す
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  LineWebhookRequestBody,
  LineMessageEvent,
  LineTextMessage,
} from '@/types/line';
import { getDocumentAdmin, addDocumentAdmin } from '@/lib/firebase/firestore';
import { decrypt } from '@/lib/encryption';
import { DecryptedSettings } from '@/types/database';

/**
 * LINE Webhook Signature の検証
 */
function validateSignature(
  body: string,
  signature: string,
  channelSecret: string
): boolean {
  const hash = crypto
    .createHmac('SHA256', channelSecret)
    .update(body)
    .digest('base64');

  return hash === signature;
}

/**
 * LINE にメッセージを返信
 */
async function replyToLine(
  replyToken: string,
  message: string,
  accessToken: string
): Promise<void> {
  const response = await fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      replyToken,
      messages: [
        {
          type: 'text',
          text: message,
        },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('LINE reply error:', error);
    throw new Error('Failed to reply to LINE');
  }
}

/**
 * Dify にメッセージを送信
 */
async function sendToDify(
  message: string,
  userId: string,
  conversationId: string | undefined,
  difyApiKey: string
): Promise<{ answer: string; conversationId: string; messageId: string }> {
  const response = await fetch('https://api.dify.ai/v1/chat-messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${difyApiKey}`,
    },
    body: JSON.stringify({
      query: message,
      user: userId,
      response_mode: 'blocking',
      conversation_id: conversationId,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('Dify API error:', error);
    throw new Error('Dify API request failed');
  }

  const data = await response.json();
  return {
    answer: data.answer,
    conversationId: data.conversation_id,
    messageId: data.message_id,
  };
}

/**
 * 会話履歴を Firestore に保存
 */
async function saveMessage(
  conversationId: string,
  lineUserId: string,
  type: 'user' | 'bot',
  content: string,
  metadata?: any
): Promise<void> {
  await addDocumentAdmin('messages', {
    conversationId,
    lineUserId,
    type,
    content,
    metadata: metadata || {},
  });
}

/**
 * 会話情報を取得または作成
 */
async function getOrCreateConversation(
  lineUserId: string
): Promise<{ id: string; difyConversationId: string | undefined }> {
  // 既存の会話を検索
  const conversations = await queryCollectionAdmin(
    'conversations',
    [{ field: 'lineUserId', operator: '==', value: lineUserId }],
    'lastMessageAt',
    'desc',
    1
  );

  if (conversations.length > 0 && conversations[0].status === 'active') {
    return {
      id: conversations[0].id,
      difyConversationId: conversations[0].difyConversationId,
    };
  }

  // 新しい会話を作成
  const newConvId = await addDocumentAdmin('conversations', {
    lineUserId,
    difyConversationId: '',
    status: 'active',
    messageCount: 0,
    lastMessageAt: new Date(),
  });

  return {
    id: newConvId,
    difyConversationId: undefined,
  };
}

// Import helper for querying
import { queryCollectionAdmin } from '@/lib/firebase/firestore';

/**
 * POST /api/line/webhook
 * LINE Webhook エンドポイント
 */
export async function POST(request: NextRequest) {
  try {
    // リクエストボディを取得
    const body = await request.text();
    const signature = request.headers.get('x-line-signature');

    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'Missing signature' },
        { status: 400 }
      );
    }

    // 設定を取得（仮のユーザーID: admin）
    // TODO: 複数ユーザー対応時は適切な方法でユーザーを特定
    const settingsDoc = await getDocumentAdmin('settings', 'admin');

    if (!settingsDoc) {
      console.error('Settings not found');
      return NextResponse.json({ success: true }); // LINE側にはエラーを返さない
    }

    // 認証情報を復号化
    const settings = {
      difyApiKey: decrypt(settingsDoc.difyApiKey),
      lineAccessToken: decrypt(settingsDoc.lineAccessToken),
      lineChannelSecret: decrypt(settingsDoc.lineChannelSecret),
    };

    // Signature を検証
    if (!validateSignature(body, signature, settings.lineChannelSecret)) {
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Webhook イベントをパース
    const webhookBody: LineWebhookRequestBody = JSON.parse(body);

    // 各イベントを処理
    for (const event of webhookBody.events) {
      if (event.type === 'message') {
        const messageEvent = event as LineMessageEvent;

        // テキストメッセージのみ処理
        if (messageEvent.message.type === 'text') {
          const textMessage = messageEvent.message as LineTextMessage;
          const userMessage = textMessage.text;
          const lineUserId = messageEvent.source.userId || 'unknown';
          const replyToken = messageEvent.replyToken;

          try {
            // 会話情報を取得または作成
            const conversation = await getOrCreateConversation(lineUserId);

            // ユーザーメッセージを保存
            await saveMessage(
              conversation.id,
              lineUserId,
              'user',
              userMessage
            );

            // Dify にメッセージを送信
            const difyResponse = await sendToDify(
              userMessage,
              lineUserId,
              conversation.difyConversationId,
              settings.difyApiKey
            );

            // 会話IDを更新（初回の場合）
            if (!conversation.difyConversationId) {
              await updateDocumentAdmin('conversations', conversation.id, {
                difyConversationId: difyResponse.conversationId,
              });
            }

            // ボットの応答を保存
            await saveMessage(
              conversation.id,
              lineUserId,
              'bot',
              difyResponse.answer,
              {
                difyMessageId: difyResponse.messageId,
              }
            );

            // LINE に返信
            await replyToLine(
              replyToken,
              difyResponse.answer,
              settings.lineAccessToken
            );

            // ログを記録
            await addDocumentAdmin('logs', {
              type: 'info',
              service: 'line',
              message: 'Message processed successfully',
              details: {
                lineUserId,
                conversationId: conversation.id,
              },
            });
          } catch (error: any) {
            console.error('Error processing message:', error);

            // エラーログを記録
            await addDocumentAdmin('logs', {
              type: 'error',
              service: 'system',
              message: 'Failed to process message',
              details: {
                error: error.message,
                lineUserId,
              },
            });

            // エラーメッセージを返信
            try {
              await replyToLine(
                replyToken,
                '申し訳ございません。エラーが発生しました。しばらくしてから再度お試しください。',
                settings.lineAccessToken
              );
            } catch (replyError) {
              console.error('Error sending error reply:', replyError);
            }
          }
        } else {
          // テキスト以外のメッセージ
          try {
            await replyToLine(
              messageEvent.replyToken,
              'テキストメッセージのみ対応しています。',
              settings.lineAccessToken
            );
          } catch (error) {
            console.error('Error replying to non-text message:', error);
          }
        }
      } else if (event.type === 'follow') {
        // フォローイベント（友だち追加）
        console.log('User followed:', event.source);

        try {
          await replyToLine(
            event.replyToken,
            'ご登録ありがとうございます！何でもお聞きください。',
            settings.lineAccessToken
          );
        } catch (error) {
          console.error('Error replying to follow event:', error);
        }
      } else if (event.type === 'unfollow') {
        // アンフォローイベント（ブロック）
        console.log('User unfollowed:', event.source);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Webhook error:', error);

    // エラーログを記録
    try {
      await addDocumentAdmin('logs', {
        type: 'error',
        service: 'line',
        message: 'Webhook processing failed',
        details: {
          error: error.message,
        },
      });
    } catch (logError) {
      console.error('Error logging webhook error:', logError);
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Import updateDocumentAdmin
import { updateDocumentAdmin } from '@/lib/firebase/firestore';

/**
 * GET /api/line/webhook
 * Webhook の検証用（LINE Platform からの検証リクエストに対応）
 */
export async function GET() {
  return NextResponse.json({ message: 'LINE Webhook endpoint is active' });
}
