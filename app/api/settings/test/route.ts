/**
 * Settings Test API
 * API接続テスト
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken } from '@/lib/firebase/admin';
import { getDocumentAdmin, setDocumentAdmin } from '@/lib/firebase/firestore';
import { decrypt } from '@/lib/encryption';
import { createDifyClient } from '@/lib/dify/client';
import { Timestamp } from 'firebase-admin/firestore';

/**
 * POST /api/settings/test
 * API接続テスト
 */
export async function POST(request: NextRequest) {
  try {
    // Authorization ヘッダーからID Tokenを取得
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const idToken = authHeader.substring(7);

    // ID Tokenを検証
    let userId: string;
    try {
      userId = await verifyIdToken(idToken);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // リクエストボディを取得
    const body = await request.json();
    const { service } = body;

    if (!service || !['dify', 'line'].includes(service)) {
      return NextResponse.json(
        { success: false, error: 'Invalid service parameter' },
        { status: 400 }
      );
    }

    // Firestoreから設定を取得
    const settingsDoc = await getDocumentAdmin('settings', userId);

    if (!settingsDoc || !settingsDoc.isConfigured) {
      return NextResponse.json({
        success: false,
        service,
        message: 'APIキーが設定されていません',
      });
    }

    // 暗号化されたデータを復号化
    const difyApiKey = decrypt(settingsDoc.difyApiKey);
    const lineAccessToken = decrypt(settingsDoc.lineAccessToken);

    // サービスごとにテスト
    if (service === 'dify') {
      const result = await testDifyConnection(difyApiKey);

      if (result.success) {
        // 成功時は lastTested を更新
        await setDocumentAdmin('settings', userId, {
          lastTested: Timestamp.now(),
        });
      }

      return NextResponse.json({
        success: result.success,
        service: 'dify',
        message: result.message,
        details: {
          latency: result.latency,
        },
      });
    } else if (service === 'line') {
      const result = await testLineConnection(lineAccessToken);

      if (result.success) {
        // 成功時は lastTested を更新
        await setDocumentAdmin('settings', userId, {
          lastTested: Timestamp.now(),
        });
      }

      return NextResponse.json({
        success: result.success,
        service: 'line',
        message: result.message,
        details: result.details,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Unknown service' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Settings test error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Dify 接続テスト
 */
async function testDifyConnection(
  apiKey: string
): Promise<{ success: boolean; message: string; latency?: number }> {
  try {
    const difyClient = createDifyClient(apiKey);
    const result = await difyClient.testConnection();
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Dify接続テストに失敗しました',
    };
  }
}

/**
 * LINE 接続テスト
 */
async function testLineConnection(
  accessToken: string
): Promise<{ success: boolean; message: string; details?: any }> {
  try {
    const startTime = Date.now();

    // LINE Bot Info API を呼び出し
    const response = await fetch('https://api.line.me/v2/bot/info', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const latency = Date.now() - startTime;

    if (!response.ok) {
      const error = await response.json();
      return {
        success: false,
        message: `LINE接続エラー: ${error.message || 'Unknown error'}`,
      };
    }

    const data = await response.json();

    return {
      success: true,
      message: 'LINE接続成功',
      details: {
        botId: data.userId,
        displayName: data.displayName,
        latency,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'LINE接続テストに失敗しました',
    };
  }
}
