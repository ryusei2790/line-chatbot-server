# API リファレンス
**プロジェクト名**: LINE × Dify AI チャットボット統合ツール
**APIバージョン**: v1
**作成日**: 2025-11-11
**最終更新**: 2025-11-11

---

## 📑 目次
1. [概要](#概要)
2. [認証](#認証)
3. [エンドポイント一覧](#エンドポイント一覧)
4. [LINE API](#line-api)
5. [Dify API](#dify-api)
6. [Settings API](#settings-api)
7. [Stats API](#stats-api)
8. [エラーコード](#エラーコード)

---

## 📌 概要

### ベースURL
- **開発環境**: `http://localhost:3000`
- **本番環境**: `https://your-domain.vercel.app`

### データフォーマット
- **リクエスト**: `application/json`
- **レスポンス**: `application/json`
- **文字エンコーディング**: `UTF-8`

### レート制限
- **未認証エンドポイント**: 60リクエスト/分
- **認証済みエンドポイント**: 300リクエスト/分

---

## 🔐 認証

### Firebase Authentication

管理APIは Firebase Authentication の ID Token を使用します。

#### リクエストヘッダー

```http
Authorization: Bearer <Firebase_ID_Token>
Content-Type: application/json
```

#### ID Token の取得例

```typescript
import { getAuth } from 'firebase/auth';

const user = getAuth().currentUser;
if (user) {
  const idToken = await user.getIdToken();
  // idToken を使ってAPIリクエスト
}
```

---

## 📋 エンドポイント一覧

| メソッド | エンドポイント | 認証 | 説明 |
|---------|---------------|------|------|
| `POST` | `/api/line/webhook` | LINE Signature | LINE Webhook受信 |
| `POST` | `/api/dify/chat` | Required | Dify Chat API呼び出し |
| `GET` | `/api/settings` | Required | 設定情報取得 |
| `POST` | `/api/settings` | Required | 設定情報保存 |
| `POST` | `/api/settings/test` | Required | 接続テスト |
| `GET` | `/api/stats` | Required | 統計情報取得 |
| `GET` | `/api/logs` | Required | ログ取得 |

---

## 📱 LINE API

### POST /api/line/webhook

LINE Platform からのメッセージを受信するWebhookエンドポイント

#### リクエスト

**ヘッダー**:
```http
Content-Type: application/json
X-Line-Signature: <LINE_Signature>
```

**ボディ**:
```json
{
  "destination": "U1234567890abcdef1234567890abcdef",
  "events": [
    {
      "type": "message",
      "message": {
        "type": "text",
        "id": "123456789012345678",
        "text": "こんにちは"
      },
      "timestamp": 1699999999999,
      "source": {
        "type": "user",
        "userId": "U1234567890abcdef1234567890abcdef"
      },
      "replyToken": "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      "mode": "active"
    }
  ]
}
```

#### レスポンス

**成功時** (200 OK):
```json
{
  "success": true
}
```

**エラー時** (400 Bad Request):
```json
{
  "success": false,
  "error": "Invalid signature"
}
```

#### エラーコード

| コード | 説明 |
|-------|------|
| `400` | Signature検証失敗 |
| `500` | サーバーエラー |

#### 処理フロー

```mermaid
sequenceDiagram
    participant LINE
    participant Webhook
    participant Dify
    participant Firestore

    LINE->>Webhook: POST /api/line/webhook
    Webhook->>Webhook: Signature検証
    Webhook->>Dify: メッセージ送信
    Dify->>Webhook: AI応答
    Webhook->>LINE: 返信
    Webhook->>Firestore: 履歴保存
    Webhook->>LINE: 200 OK
```

#### 使用例

```typescript
// LINE Platformが自動的に呼び出します
// 手動でテストする場合:

const signature = crypto
  .createHmac('SHA256', CHANNEL_SECRET)
  .update(JSON.stringify(body))
  .digest('base64');

const response = await fetch('http://localhost:3000/api/line/webhook', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Line-Signature': signature,
  },
  body: JSON.stringify(webhookBody),
});
```

---

## 🤖 Dify API

### POST /api/dify/chat

Dify Chat API とのインターフェース

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
Content-Type: application/json
```

**ボディ**:
```json
{
  "message": "こんにちは、天気を教えて",
  "conversationId": "conv_1234567890",
  "userId": "U1234567890abcdef1234567890abcdef"
}
```

**パラメータ**:
| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `message` | string | ✅ | ユーザーメッセージ |
| `conversationId` | string | ❌ | 会話ID（継続時） |
| `userId` | string | ✅ | LINEユーザーID |

#### レスポンス

**成功時** (200 OK):
```json
{
  "answer": "今日の東京の天気は晴れです。最高気温は25度の予想です。",
  "conversationId": "conv_1234567890",
  "messageId": "msg_abcdefghijk",
  "metadata": {
    "usage": {
      "promptTokens": 15,
      "completionTokens": 32,
      "totalTokens": 47
    },
    "latency": 1250
  }
}
```

**エラー時** (500 Internal Server Error):
```json
{
  "error": "Dify API error",
  "message": "API key is invalid",
  "code": "DIFY_AUTH_ERROR"
}
```

#### 使用例

```typescript
const response = await fetch('/api/dify/chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: 'こんにちは',
    userId: 'U1234567890abcdef',
  }),
});

const data = await response.json();
console.log(data.answer);
```

---

## ⚙️ Settings API

### GET /api/settings

保存された認証情報を取得

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
```

#### レスポンス

**成功時** (200 OK):
```json
{
  "difyApiKey": "sk-1234567890abcdef",
  "lineAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "lineChannelSecret": "1234567890abcdef1234567890abcdef",
  "isConfigured": true,
  "lastTested": "2025-11-11T10:30:00Z"
}
```

**未設定時** (200 OK):
```json
{
  "difyApiKey": "",
  "lineAccessToken": "",
  "lineChannelSecret": "",
  "isConfigured": false,
  "lastTested": null
}
```

#### 使用例

```typescript
const response = await fetch('/api/settings', {
  headers: {
    'Authorization': `Bearer ${idToken}`,
  },
});

const settings = await response.json();
```

---

### POST /api/settings

認証情報を保存（暗号化）

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
Content-Type: application/json
```

**ボディ**:
```json
{
  "difyApiKey": "sk-1234567890abcdef",
  "lineAccessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "lineChannelSecret": "1234567890abcdef1234567890abcdef"
}
```

**パラメータ**:
| フィールド | 型 | 必須 | 説明 |
|-----------|-----|------|------|
| `difyApiKey` | string | ✅ | Dify API Key |
| `lineAccessToken` | string | ✅ | LINE アクセストークン |
| `lineChannelSecret` | string | ✅ | LINE Channel Secret |

#### レスポンス

**成功時** (200 OK):
```json
{
  "success": true,
  "message": "設定を保存しました"
}
```

**エラー時** (400 Bad Request):
```json
{
  "success": false,
  "error": "Invalid API key format"
}
```

#### 使用例

```typescript
const response = await fetch('/api/settings', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    difyApiKey: 'sk-xxxxxxxx',
    lineAccessToken: 'xxxxxxxx',
    lineChannelSecret: 'xxxxxxxx',
  }),
});
```

---

### POST /api/settings/test

API接続テスト

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
Content-Type: application/json
```

**ボディ**:
```json
{
  "service": "dify"
}
```

**パラメータ**:
| フィールド | 型 | 必須 | 値 |
|-----------|-----|------|-----|
| `service` | string | ✅ | `dify` または `line` |

#### レスポンス

**成功時** (200 OK):
```json
{
  "success": true,
  "service": "dify",
  "message": "接続成功",
  "details": {
    "latency": 250,
    "version": "1.0.0"
  }
}
```

**失敗時** (200 OK):
```json
{
  "success": false,
  "service": "dify",
  "message": "接続失敗",
  "error": "Invalid API key"
}
```

#### 使用例

```typescript
const testDify = await fetch('/api/settings/test', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ service: 'dify' }),
});

const result = await testDify.json();
if (result.success) {
  console.log('Dify接続成功');
}
```

---

## 📊 Stats API

### GET /api/stats

統計情報を取得

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
```

**クエリパラメータ**:
| パラメータ | 型 | 必須 | 説明 | デフォルト |
|-----------|-----|------|------|-----------|
| `date` | string | ❌ | 日付 (YYYY-MM-DD) | 今日 |
| `range` | string | ❌ | 期間 (day/week/month) | day |

**例**:
```
GET /api/stats?date=2025-11-11
GET /api/stats?range=week
```

#### レスポンス

**成功時** (200 OK):
```json
{
  "date": "2025-11-11",
  "messagesReceived": 150,
  "messagesSent": 148,
  "activeUsers": 25,
  "avgResponseTime": 850,
  "errorCount": 2,
  "errorRate": 1.3,
  "uptime": 99.8
}
```

**期間指定時**:
```json
{
  "range": "week",
  "startDate": "2025-11-05",
  "endDate": "2025-11-11",
  "data": [
    {
      "date": "2025-11-11",
      "messagesReceived": 150,
      "messagesSent": 148
    },
    // ... 7日分
  ],
  "summary": {
    "totalMessages": 1050,
    "avgResponseTime": 820,
    "totalErrors": 15
  }
}
```

#### 使用例

```typescript
const response = await fetch('/api/stats?date=2025-11-11', {
  headers: {
    'Authorization': `Bearer ${idToken}`,
  },
});

const stats = await response.json();
console.log(`今日のメッセージ数: ${stats.messagesReceived}`);
```

---

## 📝 Logs API

### GET /api/logs

システムログを取得

#### リクエスト

**ヘッダー**:
```http
Authorization: Bearer <Firebase_ID_Token>
```

**クエリパラメータ**:
| パラメータ | 型 | 必須 | 説明 | デフォルト |
|-----------|-----|------|------|-----------|
| `type` | string | ❌ | ログタイプ | all |
| `service` | string | ❌ | サービス名 | all |
| `limit` | number | ❌ | 取得件数 | 50 |
| `offset` | number | ❌ | オフセット | 0 |

**例**:
```
GET /api/logs?type=error&limit=20
GET /api/logs?service=dify
```

#### レスポンス

**成功時** (200 OK):
```json
{
  "logs": [
    {
      "id": "log_123456",
      "type": "error",
      "service": "dify",
      "message": "API request failed",
      "details": {
        "statusCode": 429,
        "error": "Rate limit exceeded"
      },
      "timestamp": "2025-11-11T10:30:15Z"
    },
    {
      "id": "log_123457",
      "type": "info",
      "service": "line",
      "message": "Message sent successfully",
      "timestamp": "2025-11-11T10:30:10Z"
    }
  ],
  "total": 245,
  "hasMore": true
}
```

#### 使用例

```typescript
const response = await fetch('/api/logs?type=error&limit=20', {
  headers: {
    'Authorization': `Bearer ${idToken}`,
  },
});

const { logs } = await response.json();
logs.forEach(log => console.log(log.message));
```

---

## ⚠️ エラーコード

### HTTP ステータスコード

| コード | 説明 | 対応方法 |
|-------|------|---------|
| `200` | 成功 | - |
| `400` | リクエスト不正 | リクエストパラメータを確認 |
| `401` | 認証エラー | ID Tokenを確認 |
| `403` | 権限なし | アクセス権限を確認 |
| `404` | Not Found | エンドポイントを確認 |
| `429` | レート制限 | しばらく待ってから再試行 |
| `500` | サーバーエラー | サポートに連絡 |
| `503` | サービス利用不可 | しばらく待ってから再試行 |

### アプリケーションエラーコード

| コード | 説明 |
|-------|------|
| `INVALID_SIGNATURE` | LINE Signature検証失敗 |
| `DIFY_AUTH_ERROR` | Dify API認証エラー |
| `DIFY_API_ERROR` | Dify APIエラー |
| `LINE_API_ERROR` | LINE APIエラー |
| `FIRESTORE_ERROR` | Firestore操作エラー |
| `ENCRYPTION_ERROR` | 暗号化/復号化エラー |
| `VALIDATION_ERROR` | バリデーションエラー |
| `NOT_CONFIGURED` | APIキー未設定 |

### エラーレスポンス形式

```json
{
  "error": "DIFY_AUTH_ERROR",
  "message": "Invalid API key",
  "details": {
    "service": "dify",
    "timestamp": "2025-11-11T10:30:00Z"
  }
}
```

---

## 🔧 外部API仕様

### LINE Messaging API

**ドキュメント**: https://developers.line.biz/ja/reference/messaging-api/

**主要エンドポイント**:
- `POST https://api.line.me/v2/bot/message/reply` - 返信
- `POST https://api.line.me/v2/bot/message/push` - プッシュ送信

### Dify API

**ドキュメント**: https://docs.dify.ai/

**主要エンドポイント**:
- `POST https://api.dify.ai/v1/chat-messages` - チャット送信
- `GET https://api.dify.ai/v1/conversations/:id` - 会話取得

---

## 📝 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|-----------|---------|--------|
| 2025-11-11 | 1.0.0 | 初版作成 | Claude |

---

## 📎 関連ドキュメント
- [要件定義書](./requirements.md)
- [技術仕様書](./technical-specs.md)
- [実装ログ](./implementation-log.md)
- [README](../README.md)
