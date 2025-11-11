/**
 * Settings API
 * 認証情報の保存・取得API
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken } from '@/lib/firebase/admin';
import {
  getDocumentAdmin,
  setDocumentAdmin,
} from '@/lib/firebase/firestore';
import { encrypt, decrypt } from '@/lib/encryption';
import { DecryptedSettings } from '@/types/database';

/**
 * GET /api/settings
 * 保存された認証情報を取得
 */
export async function GET(request: NextRequest) {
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

    // Firestoreから設定を取得
    const settingsDoc = await getDocumentAdmin('settings', userId);

    if (!settingsDoc) {
      // 設定が存在しない場合は空の設定を返す
      return NextResponse.json({
        difyApiKey: '',
        lineAccessToken: '',
        lineChannelSecret: '',
        isConfigured: false,
        lastTested: null,
      });
    }

    // 暗号化されたデータを復号化
    const decryptedSettings: DecryptedSettings = {
      difyApiKey: settingsDoc.difyApiKey ? decrypt(settingsDoc.difyApiKey) : '',
      lineAccessToken: settingsDoc.lineAccessToken
        ? decrypt(settingsDoc.lineAccessToken)
        : '',
      lineChannelSecret: settingsDoc.lineChannelSecret
        ? decrypt(settingsDoc.lineChannelSecret)
        : '',
      isConfigured: settingsDoc.isConfigured || false,
      lastTested: settingsDoc.lastTested
        ? settingsDoc.lastTested.toDate().toISOString()
        : null,
    };

    return NextResponse.json(decryptedSettings);
  } catch (error: any) {
    console.error('Settings GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/settings
 * 認証情報を保存（暗号化）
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
    const { difyApiKey, lineAccessToken, lineChannelSecret } = body;

    // バリデーション
    if (!difyApiKey || !lineAccessToken || !lineChannelSecret) {
      return NextResponse.json(
        { success: false, error: 'All fields are required' },
        { status: 400 }
      );
    }

    // 認証情報を暗号化
    const encryptedSettings = {
      difyApiKey: encrypt(difyApiKey),
      lineAccessToken: encrypt(lineAccessToken),
      lineChannelSecret: encrypt(lineChannelSecret),
      isConfigured: true,
    };

    // Firestoreに保存
    await setDocumentAdmin('settings', userId, encryptedSettings);

    return NextResponse.json({
      success: true,
      message: '設定を保存しました',
    });
  } catch (error: any) {
    console.error('Settings POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
