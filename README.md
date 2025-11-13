# LINE Dify Webhook

シンプルなLINE BotとDify APIの連携Webhookサーバー

## 概要

このプロジェクトは、LINE Messaging APIとDify AIを連携させる最小限のWebhookサーバーです。
LINEから受信したメッセージをDify APIに送信し、その応答をLINEに返信します。

## 特徴

- 🚀 **シンプル設計**: 環境変数のみで設定完了
- 🔒 **セキュア**: LINE Webhook Signature検証
- ⚡ **高速**: Vercel Serverless Functions
- 📝 **テキストのみ**: テキストメッセージに特化

## 技術スタック

- **Framework**: Next.js 16
- **Language**: TypeScript 5
- **Hosting**: Vercel
- **APIs**: LINE Messaging API, Dify API

## セットアップ

### 1. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定：

```bash
# LINE Platform Configuration
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret

# Dify API Configuration
DIFY_API_KEY=your_dify_api_key
DIFY_API_URL=https://api.dify.ai/v1

# Optional Workflow Inputs
DIFY_DEFAULT_TO_MAIL=recipient@example.com
DIFY_DEFAULT_INPUTS={"language":"ja"}
```

### 2. LINE Developers設定

1. [LINE Developers Console](https://developers.line.biz/)でチャネルを作成
2. Messaging APIを有効化
3. Channel Access Tokenを発行
4. Channel Secretをコピー
5. Webhook URLを設定: `https://your-domain.vercel.app/api/line/webhook`
6. Webhookを有効化

### 3. Dify API設定

1. [Dify](https://dify.ai/)でアカウントを作成
2. Chat Botを作成
3. API Keyを発行

#### Dify Workflow入力の扱い

DifyでInput Formを必須にしている場合（例: `toMail`）は、以下のいずれかを設定してWebhookに値を渡します。

- `.env.local` / Vercel環境変数で `DIFY_DEFAULT_TO_MAIL` を指定
- `.env.local` / Vercel環境変数で `DIFY_DEFAULT_INPUTS` にJSON文字列を設定（例: `{"language":"ja","toMail":"foo@example.com"}`）
- LINEメッセージ本文にメールアドレスを含める（最初に検出したメールアドレスを`toMail`に利用）

これにより、Dify Workflowで必須となっているInput Formに自動で値が補充され、`toMail is required` エラーを防げます。

### 4. 開発環境の起動

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

### 5. ビルド

```bash
npm run build
npm run start
```

## Vercelへのデプロイ

### 方法1: Vercel CLI

```bash
# Vercel CLIのインストール
npm i -g vercel

# ログイン
vercel login

# デプロイ
vercel --prod
```

### 方法2: GitHub連携

1. GitHubリポジトリにプッシュ
2. Vercelダッシュボードで「New Project」
3. リポジトリを選択
4. 環境変数を設定
5. デプロイ

### Vercelでの環境変数設定

Vercel Dashboard → Settings → Environment Variablesで以下を追加：

- `LINE_CHANNEL_ACCESS_TOKEN`
- `LINE_CHANNEL_SECRET`
- `DIFY_API_KEY`
- `DIFY_API_URL`
- `DIFY_DEFAULT_TO_MAIL`（Workflowで宛先メールが必須の場合）
- `DIFY_DEFAULT_INPUTS`（Workflowの追加入力をJSON文字列で渡す場合）

## プロジェクト構造

```
code/
├── app/
│   ├── api/line/webhook/
│   │   └── route.ts          # LINE Webhook エンドポイント
│   ├── layout.tsx             # 最小限のレイアウト
│   ├── page.tsx               # ステータスページ
│   └── globals.css            # 基本スタイル
├── lib/
│   └── dify/
│       └── client.ts          # Dify APIクライアント
├── types/
│   ├── line.ts                # LINE API型定義
│   └── dify.ts                # Dify API型定義
├── .env.local.example         # 環境変数テンプレート
├── package.json
└── README.md
```

## APIエンドポイント

### `GET /api/line/webhook`

Webhookの動作確認用エンドポイント

**Response:**
```json
{
  "message": "LINE Webhook endpoint is active"
}
```

### `POST /api/line/webhook`

LINE Webhookイベントを受信するエンドポイント

**Headers:**
- `x-line-signature`: LINE Webhook Signature

**Request Body:**
```json
{
  "destination": "xxxxxxxxxx",
  "events": [
    {
      "type": "message",
      "message": {
        "type": "text",
        "text": "こんにちは"
      },
      "replyToken": "nHuyWiB7yP5Zw52FIkcQobQuGDXCTA",
      "source": {
        "type": "user",
        "userId": "U4af4980629..."
      }
    }
  ]
}
```

## 動作フロー

1. ユーザーがLINE BotにメッセージSを送信
2. LINE PlatformがWebhook (`/api/line/webhook`) にPOSTリクエスト
3. Signature検証
4. Dify APIにメッセージを送信
5. Dify APIからの応答を取得
6. LINE Messaging APIで返信

## トラブルシューティング

### Webhook接続エラー

**エラー:** `Invalid signature`

**解決方法:**
- `LINE_CHANNEL_SECRET`が正しいか確認
- LINE Developers ConsoleでWebhook URLが正しく設定されているか確認

### Dify API エラー

**エラー:** `Dify API error`

**解決方法:**
- `DIFY_API_KEY`が正しいか確認
- Dify側でAPI Keyが有効か確認
- API使用制限に達していないか確認
- Workflowで必須のInput Formがある場合は `DIFY_DEFAULT_TO_MAIL` などで値を補完

### LINE Messaging API エラー

**エラー:** `Authentication failed. Confirm that the access token in the authorization header is valid.`

**解決方法:**
- LINE Developers Consoleでチャネルアクセストークンを再発行
- `LINE_CHANNEL_ACCESS_TOKEN` を最新の値に更新
- Messaging APIのLong-livedチャネルアクセストークンを利用

### 環境変数が読み込まれない

**解決方法:**
- `.env.local`ファイルが正しい場所にあるか確認
- 開発サーバーを再起動 (`npm run dev`)
- Vercelの場合、Dashboard から環境変数が設定されているか確認

## 制限事項

- テキストメッセージのみ対応
- 会話履歴は保存されない（Dify側で管理）
- 1つのLINE Botと1つのDify Botのみ対応

## ライセンス

MIT License

## 参考リンク

- [LINE Messaging API Documentation](https://developers.line.biz/ja/docs/messaging-api/)
- [Dify API Documentation](https://docs.dify.ai/guides/application-publishing/developing-with-apis)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel Documentation](https://vercel.com/docs)
