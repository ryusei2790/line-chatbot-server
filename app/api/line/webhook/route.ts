/**
 * LINE Webhook API (Minimal)
 * LINE Platform からのメッセージを受信し、Dify に送信して応答を返す
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  LineWebhookRequestBody,
  LineMessageEvent,
  LineTextMessage,
} from '@/types/line';
import { createDifyClient } from '@/lib/dify/client';

interface AppConfig {
  lineAccessToken: string;
  lineChannelSecret: string;
  difyApiKey: string;
  difyApiUrl: string;
  difyDefaultInputs: Record<string, any>;
  difyDefaultToMail?: string;
}

function parseJsonInputs(
  value: string | undefined,
  envName: string
): Record<string, any> {
  if (!value) {
    return {};
  }

  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(`${envName} must be a JSON object`);
    }
    return parsed as Record<string, any>;
  } catch (error: any) {
    throw new Error(
      `Invalid JSON in ${envName}: ${error?.message || 'Unknown error'}`
    );
  }
}

function extractEmailAddress(text: string): string | null {
  const match = text.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
  );
  return match ? match[0] : null;
}

/**
 * 環境変数から設定を取得
 */
function getConfig(): AppConfig {
  const lineAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const lineChannelSecret = process.env.LINE_CHANNEL_SECRET;
  const difyApiKey = process.env.DIFY_API_KEY;
  const difyApiUrl = process.env.DIFY_API_URL || 'https://api.dify.ai/v1';
  const difyDefaultInputs = parseJsonInputs(
    process.env.DIFY_DEFAULT_INPUTS,
    'DIFY_DEFAULT_INPUTS'
  );
  const difyDefaultToMail = process.env.DIFY_DEFAULT_TO_MAIL?.trim();

  if (!lineAccessToken || !lineChannelSecret || !difyApiKey) {
    throw new Error('Missing required environment variables');
  }

  return {
    lineAccessToken,
    lineChannelSecret,
    difyApiKey,
    difyApiUrl,
    difyDefaultInputs,
    difyDefaultToMail,
  };
}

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
 * POST /api/line/webhook
 * LINE Webhook エンドポイント
 */
export async function POST(request: NextRequest) {
  try {
    // 設定を取得
    const config = getConfig();

    // リクエストボディを取得
    const body = await request.text();
    const signature = request.headers.get('x-line-signature');

    if (!signature) {
      return NextResponse.json(
        { success: false, error: 'Missing signature' },
        { status: 400 }
      );
    }

    // Signature を検証
    if (!validateSignature(body, signature, config.lineChannelSecret)) {
      return NextResponse.json(
        { success: false, error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Webhook イベントをパース
    const webhookBody: LineWebhookRequestBody = JSON.parse(body);

    // Dify クライアントを作成
    const difyClient = createDifyClient(config.difyApiKey, config.difyApiUrl);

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
          const difyInputs: Record<string, any> = {
            ...config.difyDefaultInputs,
          };

          if (config.difyDefaultToMail && !difyInputs.toMail) {
            difyInputs.toMail = config.difyDefaultToMail;
          }

          const emailFromMessage = extractEmailAddress(userMessage);
          if (emailFromMessage) {
            difyInputs.toMail = emailFromMessage;
          }

          const hasInputs = Object.keys(difyInputs).length > 0;

          try {
            // Dify にメッセージを送信
            const difyResponse = await difyClient.sendMessage({
              message: userMessage,
              userId: lineUserId,
              inputs: hasInputs ? difyInputs : undefined,
            });

            // LINE に返信
            await replyToLine(
              replyToken,
              difyResponse.answer,
              config.lineAccessToken
            );
          } catch (error: any) {
            console.error('Error processing message:', error);

            // エラーメッセージを返信
            try {
              await replyToLine(
                replyToken,
                '申し訳ございません。エラーが発生しました。しばらくしてから再度お試しください。',
                config.lineAccessToken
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
              config.lineAccessToken
            );
          } catch (error) {
            console.error('Error replying to non-text message:', error);
          }
        }
      } else if (event.type === 'follow') {
        // フォローイベント（友だち追加）
        try {
          await replyToLine(
            event.replyToken,
            'ご登録ありがとうございます！何でもお聞きください。',
            config.lineAccessToken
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
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/line/webhook
 * Webhook の検証用（LINE Platform からの検証リクエストに対応）
 */
export async function GET() {
  return NextResponse.json({ message: 'LINE Webhook endpoint is active' });
}
