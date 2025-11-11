# 技術仕様書
**プロジェクト名**: LINE × Dify AI チャットボット統合ツール
**バージョン**: 1.0.0 (フェーズ1)
**作成日**: 2025-11-11
**最終更新**: 2025-11-11

---

## 📑 目次
1. [システムアーキテクチャ](#システムアーキテクチャ)
2. [技術スタック](#技術スタック)
3. [データベース設計](#データベース設計)
4. [API設計](#api設計)
5. [認証・認可](#認証認可)
6. [セキュリティ](#セキュリティ)
7. [デプロイメント](#デプロイメント)
8. [環境変数](#環境変数)

---

## 🏗️ システムアーキテクチャ

### 全体構成図

```
┌─────────────────┐
│  LINE Platform  │
└────────┬────────┘
         │ Webhook
         ▼
┌─────────────────────────────────────────┐
│         Vercel (Next.js)                │
│  ┌───────────────────────────────────┐  │
│  │  Frontend (React 19)              │  │
│  │  - Dashboard UI                   │  │
│  │  - shadcn/ui Components           │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  API Routes (Next.js)             │  │
│  │  - /api/line/webhook              │  │
│  │  - /api/dify/chat                 │  │
│  │  - /api/settings                  │  │
│  └───────────────────────────────────┘  │
└──────────┬─────────────┬────────────────┘
           │             │
           ▼             ▼
   ┌──────────────┐  ┌──────────────┐
   │  Dify API    │  │  Firebase    │
   │              │  │  - Auth      │
   │              │  │  - Firestore │
   └──────────────┘  └──────────────┘
```

### コンポーネント構成

#### フロントエンド
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19 + shadcn/ui
- **State Management**: React Hooks (useState, useContext)
- **Styling**: Tailwind CSS 4.1.9
- **Form**: React Hook Form + Zod

#### バックエンド
- **Runtime**: Next.js API Routes (Serverless Functions)
- **Language**: TypeScript 5
- **HTTP Client**: Fetch API / Axios
- **Validation**: Zod

#### データベース
- **Primary DB**: Firebase Firestore
- **Authentication**: Firebase Authentication

#### 外部API
- **LINE**: LINE Messaging API
- **AI**: Dify API

---

## 🛠️ 技術スタック

### フロントエンド

| カテゴリ | 技術 | バージョン | 用途 |
|---------|------|-----------|------|
| フレームワーク | Next.js | 16.0.0 | SSR/SSG |
| UI | React | 19.2.0 | コンポーネント |
| UI コンポーネント | shadcn/ui | - | UIライブラリ |
| スタイリング | Tailwind CSS | 4.1.9 | CSS |
| フォーム | React Hook Form | 7.60.0 | フォーム管理 |
| バリデーション | Zod | 3.25.76 | スキーマ検証 |
| アイコン | Lucide React | 0.454.0 | アイコン |
| チャート | Recharts | 2.15.4 | データ可視化 |
| 通知 | Sonner | - | トースト通知 |
| テーマ | Next-themes | - | ダークモード |

### バックエンド

| カテゴリ | 技術 | バージョン | 用途 |
|---------|------|-----------|------|
| ランタイム | Node.js | 18.x+ | サーバー |
| 言語 | TypeScript | 5.x | 型安全性 |
| HTTP Client | Axios | 最新 | API通信 |
| LINE SDK | @line/bot-sdk | 最新 | LINE API |
| Firebase | firebase | 最新 | BaaS |
| 暗号化 | crypto (Node.js) | - | 認証情報暗号化 |

### インフラ・デプロイ

| カテゴリ | 技術 | 用途 |
|---------|------|------|
| ホスティング | Vercel | フロント+API |
| データベース | Firebase Firestore | NoSQL DB |
| 認証 | Firebase Auth | ユーザー認証 |
| CDN | Vercel Edge | 静的ファイル配信 |
| SSL | Vercel | HTTPS自動設定 |

### 開発ツール

| カテゴリ | 技術 | 用途 |
|---------|------|------|
| パッケージ管理 | pnpm | 依存管理 |
| Linter | ESLint | コード品質 |
| Formatter | Prettier | コード整形 |
| Git | Git | バージョン管理 |

---

## 🗄️ データベース設計

### Firestore コレクション構造

#### 1. `users` コレクション
管理画面のユーザー情報

```typescript
users/{userId}
{
  email: string;              // メールアドレス
  displayName: string;        // 表示名
  createdAt: Timestamp;       // 作成日時
  updatedAt: Timestamp;       // 更新日時
  role: 'admin' | 'user';     // ロール（将来用）
}
```

#### 2. `settings` コレクション
API認証情報（暗号化）

```typescript
settings/{userId}
{
  difyApiKey: string;          // 暗号化されたDify API Key
  lineAccessToken: string;     // 暗号化されたLINE Access Token
  lineChannelSecret: string;   // 暗号化されたLINE Channel Secret
  isConfigured: boolean;       // 設定完了フラグ
  lastTested: Timestamp;       // 最終接続テスト日時
  updatedAt: Timestamp;        // 更新日時
}
```

#### 3. `conversations` コレクション
会話セッション管理

```typescript
conversations/{conversationId}
{
  lineUserId: string;           // LINE ユーザーID
  difyConversationId: string;   // Dify会話ID
  startedAt: Timestamp;         // 開始日時
  lastMessageAt: Timestamp;     // 最終メッセージ日時
  messageCount: number;         // メッセージ数
  status: 'active' | 'ended';   // ステータス
}
```

#### 4. `messages` コレクション
会話履歴

```typescript
messages/{messageId}
{
  conversationId: string;       // 会話ID
  lineUserId: string;           // LINE ユーザーID
  type: 'user' | 'bot';         // メッセージタイプ
  content: string;              // メッセージ内容
  timestamp: Timestamp;         // タイムスタンプ
  metadata: {
    difyMessageId?: string;     // Dify メッセージID
    tokens?: number;            // トークン数
    latency?: number;           // 応答時間(ms)
  };
}
```

#### 5. `logs` コレクション
システムログ

```typescript
logs/{logId}
{
  type: 'info' | 'error' | 'warning'; // ログレベル
  service: 'line' | 'dify' | 'system'; // サービス
  message: string;                     // メッセージ
  details: any;                        // 詳細情報
  timestamp: Timestamp;                // タイムスタンプ
  userId?: string;                     // ユーザーID（任意）
}
```

#### 6. `stats` コレクション
日次統計情報

```typescript
stats/{date}  // date: YYYY-MM-DD
{
  date: string;                   // 日付
  messagesReceived: number;       // 受信メッセージ数
  messagesSent: number;           // 送信メッセージ数
  activeUsers: number;            // アクティブユーザー数
  avgResponseTime: number;        // 平均応答時間(ms)
  errorCount: number;             // エラー数
  updatedAt: Timestamp;           // 更新日時
}
```

### インデックス設定

```javascript
// messages コレクション
conversationId (ASC) + timestamp (DESC)
lineUserId (ASC) + timestamp (DESC)

// logs コレクション
timestamp (DESC)
type (ASC) + timestamp (DESC)

// conversations コレクション
lineUserId (ASC) + lastMessageAt (DESC)
```

---

## 🔌 API設計

### 1. LINE Webhook API

**エンドポイント**: `POST /api/line/webhook`

**用途**: LINE Platformからのメッセージを受信

**リクエスト**:
```typescript
// LINEからのWebhook
{
  destination: string;
  events: [
    {
      type: 'message';
      message: {
        type: 'text';
        id: string;
        text: string;
      };
      timestamp: number;
      source: {
        type: 'user';
        userId: string;
      };
      replyToken: string;
    }
  ];
}
```

**レスポンス**:
```typescript
// 200 OK
{
  success: true
}
```

**処理フロー**:
1. LINE Signature の検証
2. イベントタイプの判定
3. Dify API へメッセージ送信
4. Dify の応答を LINE に返信
5. Firestore に会話履歴を保存

---

### 2. Dify Chat API クライアント

**エンドポイント**: `POST /api/dify/chat`

**用途**: Dify API とのインターフェース

**リクエスト**:
```typescript
{
  message: string;
  conversationId?: string;
  userId: string;
}
```

**レスポンス**:
```typescript
{
  answer: string;
  conversationId: string;
  messageId: string;
  metadata: {
    usage: {
      tokens: number;
    };
  };
}
```

**処理フロー**:
1. Firestore から Dify API Key を取得
2. Dify API を呼び出し
3. 応答をパース
4. エラーハンドリング

---

### 3. Settings API

**エンドポイント**: `GET/POST /api/settings`

**用途**: 認証情報の保存・取得

#### GET (取得)

**リクエスト**:
```typescript
// Firebase ID Token を Bearer Token で送信
Authorization: Bearer <idToken>
```

**レスポンス**:
```typescript
{
  difyApiKey: string;      // 復号化済み
  lineAccessToken: string;
  lineChannelSecret: string;
  isConfigured: boolean;
  lastTested: string;
}
```

#### POST (保存)

**リクエスト**:
```typescript
{
  difyApiKey: string;
  lineAccessToken: string;
  lineChannelSecret: string;
}
```

**レスポンス**:
```typescript
{
  success: true;
  message: '設定を保存しました'
}
```

**処理フロー**:
1. Firebase Authentication で認証
2. 認証情報を暗号化
3. Firestore に保存

---

### 4. Test Connection API

**エンドポイント**: `POST /api/settings/test`

**用途**: API接続テスト

**リクエスト**:
```typescript
{
  service: 'dify' | 'line';
}
```

**レスポンス**:
```typescript
{
  success: boolean;
  message: string;
  details?: any;
}
```

---

### 5. Stats API

**エンドポイント**: `GET /api/stats?date=YYYY-MM-DD`

**用途**: 統計情報取得

**レスポンス**:
```typescript
{
  date: string;
  messagesReceived: number;
  messagesSent: number;
  activeUsers: number;
  avgResponseTime: number;
  errorCount: number;
  uptime: number;
}
```

---

## 🔐 認証・認可

### Firebase Authentication

#### 認証フロー

```
1. ユーザーがメール/パスワードでログイン
   ↓
2. Firebase Authentication が ID Token を発行
   ↓
3. クライアントが ID Token をローカルストレージに保存
   ↓
4. API リクエスト時に Bearer Token として送信
   ↓
5. サーバーで ID Token を検証
   ↓
6. UID を取得してFirestoreアクセス
```

#### 実装方法

**クライアント側**:
```typescript
import { signInWithEmailAndPassword } from 'firebase/auth';

const login = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
  const idToken = await userCredential.user.getIdToken();
  // idToken を使ってAPI呼び出し
};
```

**サーバー側**:
```typescript
import { getAuth } from 'firebase-admin/auth';

const verifyToken = async (idToken: string) => {
  const decodedToken = await getAuth().verifyIdToken(idToken);
  return decodedToken.uid;
};
```

### セキュリティルール (Firestore)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // users コレクション
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // settings コレクション
    match /settings/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // conversations コレクション
    match /conversations/{conversationId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }

    // messages コレクション
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }

    // logs コレクション
    match /logs/{logId} {
      allow read: if request.auth != null;
      allow create: if true; // システムログは常に作成可能
    }

    // stats コレクション
    match /stats/{date} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 🔒 セキュリティ

### 1. 認証情報の暗号化

**方式**: AES-256-GCM

**実装**:
```typescript
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!; // 32 bytes
const IV_LENGTH = 16;

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    'aes-256-gcm',
    Buffer.from(ENCRYPTION_KEY, 'hex'),
    iv
  );

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();

  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
}

export function decrypt(text: string): string {
  const parts = text.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const authTag = Buffer.from(parts[1], 'hex');
  const encrypted = parts[2];

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    Buffer.from(ENCRYPTION_KEY, 'hex'),
    iv
  );
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
```

### 2. LINE Webhook 検証

**実装**:
```typescript
import crypto from 'crypto';

export function validateLineSignature(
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
```

### 3. 環境変数管理

**機密情報**:
- `ENCRYPTION_KEY`: 暗号化キー（32 bytes hex）
- `FIREBASE_SERVICE_ACCOUNT`: Firebase Admin SDK 認証情報
- `NEXT_PUBLIC_FIREBASE_*`: Firebase クライアント設定

**セキュリティ対策**:
- `.env.local` をGitに含めない
- Vercel Environment Variables で管理
- 本番環境と開発環境で異なるキーを使用

---

## 🚀 デプロイメント

### Vercel デプロイ設定

#### vercel.json
```json
{
  "buildCommand": "pnpm run build",
  "devCommand": "pnpm run dev",
  "installCommand": "pnpm install",
  "framework": "nextjs",
  "regions": ["hnd1"],
  "env": {
    "ENCRYPTION_KEY": "@encryption-key",
    "FIREBASE_PROJECT_ID": "@firebase-project-id",
    "FIREBASE_CLIENT_EMAIL": "@firebase-client-email",
    "FIREBASE_PRIVATE_KEY": "@firebase-private-key"
  }
}
```

### ビルド手順

```bash
# 依存関係のインストール
pnpm install

# ビルド
pnpm run build

# 本番環境起動（ローカルテスト）
pnpm run start
```

### デプロイコマンド

```bash
# Vercel CLI でデプロイ
vercel --prod

# または GitHub 連携で自動デプロイ
git push origin main
```

---

## 🌍 環境変数

### 開発環境 (.env.local)

```env
# Firebase (Client)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin (Server)
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Encryption
ENCRYPTION_KEY=your_32_byte_hex_key

# Node Environment
NODE_ENV=development
```

### 本番環境 (Vercel)

上記の環境変数をVercel Dashboardで設定
- Environment: Production
- Type: Encrypted (for sensitive values)

---

## 📊 パフォーマンス最適化

### フロントエンド
- **Code Splitting**: Dynamic imports
- **Image Optimization**: Next.js Image component
- **CSS**: Tailwind CSS purge
- **Caching**: Vercel Edge CDN

### バックエンド
- **Cold Start**: 最小限の依存関係
- **Database**: Firestore インデックス最適化
- **API**: レスポンスキャッシュ（適切な場合）

---

## 📝 変更履歴

| 日付 | バージョン | 変更内容 | 担当者 |
|------|-----------|---------|--------|
| 2025-11-11 | 1.0.0 | 初版作成 | Claude |

---

## 📎 関連ドキュメント
- [要件定義書](./requirements.md)
- [実装ログ](./implementation-log.md)
- [API リファレンス](./api-reference.md)
