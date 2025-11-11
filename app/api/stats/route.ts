/**
 * Stats API
 * 統計情報の取得
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyIdToken } from '@/lib/firebase/admin';
import { getDocumentAdmin } from '@/lib/firebase/firestore';
import { StatsResponse } from '@/types/database';

/**
 * GET /api/stats?date=YYYY-MM-DD
 * 統計情報を取得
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
    try {
      await verifyIdToken(idToken);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    // クエリパラメータから日付を取得
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');

    // 日付が指定されていない場合は今日の日付
    const date = dateParam || new Date().toISOString().split('T')[0];

    // Firestoreから統計情報を取得
    const statsDoc = await getDocumentAdmin('stats', date);

    if (!statsDoc) {
      // 統計情報が存在しない場合は初期値を返す
      const response: StatsResponse = {
        date,
        messagesReceived: 0,
        messagesSent: 0,
        activeUsers: 0,
        avgResponseTime: 0,
        errorCount: 0,
        errorRate: 0,
        uptime: 100,
      };

      return NextResponse.json(response);
    }

    // エラー率と稼働率を計算
    const totalMessages = statsDoc.messagesReceived + statsDoc.messagesSent;
    const errorRate =
      totalMessages > 0 ? (statsDoc.errorCount / totalMessages) * 100 : 0;
    const uptime = totalMessages > 0 ? 100 - errorRate : 100;

    const response: StatsResponse = {
      date: statsDoc.date,
      messagesReceived: statsDoc.messagesReceived || 0,
      messagesSent: statsDoc.messagesSent || 0,
      activeUsers: statsDoc.activeUsers || 0,
      avgResponseTime: statsDoc.avgResponseTime || 0,
      errorCount: statsDoc.errorCount || 0,
      errorRate: Math.round(errorRate * 10) / 10,
      uptime: Math.round(uptime * 10) / 10,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Stats GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
