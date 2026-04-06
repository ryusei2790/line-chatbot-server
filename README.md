# 💬 LINE Dify Webhook

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)](https://line.ryutech.tokyo/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

> **LINE Messaging API と Dify AI を繋ぐ、シンプルな Webhook サーバー。**

🔗 **ライブデモ:** [https://line.ryutech.tokyo/](https://line.ryutech.tokyo/)

---

## 📖 概要

このプロジェクトは、LINE Messaging API と Dify AI を連携させる最小構成の Webhook サーバーです。
LINE からメッセージを受信し、Dify API に転送して、AI の応答をそのまま LINE に返信します。

### なぜ作ったのか

- LINE 公式アカウントで手軽に AI テストができる環境が欲しかった
- Dify の Chat Bot / Workflow を LINE から気軽に試せる仕組みを作りたかった
- 設定は環境変数だけで完結する、運用コストゼロの構成を目指した

---

## ✨ 主な機能

- **Webhook 受信**: LINE Platform からのイベントを受け取り、Signature を検証
- **Dify AI 連携**: テキストメッセージを Dify API に転送し、AI 応答を取得
- **自動返信**: Dify の応答を LINE Messaging API 経由でユーザーに返信
- **フォロー対応**: Bot を友だち追加したユーザーへの自動あいさつ
- **Workflow 入力補完**: Dify Workflow の必須 Input（例: `toMail`）を環境変数またはメッセージ本文から自動補完

---

## 🛠 技術スタック

| カテゴリ | 技術 |
|:--|:--|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript 5 |
| ランタイム | Node.js 22 |
| インフラ | Vercel Serverless Functions |
| 開発環境 | Docker / Docker Compose |
| 外部 API | LINE Messaging API, Dify API |

---

## 🏗 アーキテクチャ

```mermaid
sequenceDiagram
    participant User as LINEユーザー
    participant LINE as LINE Platform
    participant Server as Webhook Server<br/>(Next.js / Vercel)
    participant Dify as Dify AI

    User->>LINE: メッセージ送信
    LINE->>Server: POST /api/line/webhook<br/>(x-line-signature ヘッダー付き)
    Server->>Server: Signature 検証
    Server->>Dify: メッセージ転送<br/>(DIFY_API_KEY)
    Dify-->>Server: AI 応答
    Server->>LINE: Reply API で返信
    LINE-->>User: AI の返答が届く
```

---

## 🚀 はじめ方

### 前提条件

- Node.js 22 以上 **または** Docker / Docker Compose
- LINE Developers アカウント
- Dify アカウント

### 1. リポジトリをクローン

```bash
git clone https://github.com/ryusei2790/line-chatbot-server.git
cd line-chatbot-server
```

### 2. 環境変数を設定

```bash
cp .env.example .env.local
```

`.env.local` を編集して以下の値を設定します：

```bash
# LINE Messaging API（LINE Developers Console で取得）
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret

# Dify API
DIFY_API_KEY=your_dify_api_key
DIFY_API_URL=https://api.dify.ai/v1

# Dify Workflow オプション（任意）
DIFY_DEFAULT_TO_MAIL=recipient@example.com
DIFY_DEFAULT_INPUTS={"language":"ja"}
```

### 3. 起動

#### Docker で起動（推奨）

```bash
docker compose up
```

ホットリロード対応で起動します。ソースを変更すると自動で反映されます。

```bash
# バックグラウンドで起動
docker compose up -d

# ログ確認
docker compose logs -f

# 停止
docker compose down
```

#### ローカルで起動

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) でアクセスできます。

---

## 🔧 LINE / Dify の設定

### LINE Developers 設定

1. [LINE Developers Console](https://developers.line.biz/) でチャネルを作成
2. Messaging API を有効化
3. Channel Access Token を発行
4. Channel Secret をコピー
5. Webhook URL を設定: `https://your-domain/api/line/webhook`
6. Webhook を有効化・検証

### Dify 設定

1. [Dify](https://dify.ai/) でアカウントを作成
2. Chat Bot または Workflow を作成
3. API Key を発行し `DIFY_API_KEY` に設定

#### Dify Workflow の必須入力への対応

Workflow で Input Form を必須にしている場合（例: `toMail`）は、以下のいずれかで値を渡します：

| 方法 | 設定 |
|:--|:--|
| 環境変数で固定 | `DIFY_DEFAULT_TO_MAIL=foo@example.com` |
| JSON で複数指定 | `DIFY_DEFAULT_INPUTS={"toMail":"foo@example.com","language":"ja"}` |
| LINE メッセージ本文に含める | メッセージ内のメールアドレスが自動で `toMail` にセット |

---

## 🌐 デプロイ（Vercel）

### GitHub 連携（推奨）

1. GitHub にプッシュ
2. [Vercel Dashboard](https://vercel.com/) で「New Project」→ リポジトリを選択
3. Environment Variables に以下を設定：
   - `LINE_CHANNEL_ACCESS_TOKEN`
   - `LINE_CHANNEL_SECRET`
   - `DIFY_API_KEY`
   - `DIFY_API_URL`
   - `DIFY_DEFAULT_TO_MAIL`（任意）
   - `DIFY_DEFAULT_INPUTS`（任意）
4. Deploy

### Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## 📡 API エンドポイント

### `GET /api/line/webhook`

Webhook の動作確認用エンドポイント

**Response:**
```json
{
  "message": "LINE Webhook endpoint is active"
}
```

### `POST /api/line/webhook`

LINE Webhook イベントを受信するエンドポイント

**Headers:**
- `x-line-signature`: LINE Webhook Signature（必須）

**Request Body（LINE Platform から自動送信）:**
```json
{
  "destination": "xxxxxxxxxx",
  "events": [
    {
      "type": "message",
      "message": { "type": "text", "text": "こんにちは" },
      "replyToken": "nHuyWiB7yP5Zw52FIkcQobQuGDXCTA",
      "source": { "type": "user", "userId": "U4af4980629..." }
    }
  ]
}
```

---

## 📁 プロジェクト構造

```
line-chatbot-server/
├── app/
│   ├── api/line/webhook/
│   │   └── route.ts          # LINE Webhook エンドポイント
│   ├── layout.tsx             # ルートレイアウト
│   ├── page.tsx               # ステータスページ
│   └── globals.css            # グローバルスタイル
├── lib/
│   └── dify/
│       └── client.ts          # Dify API クライアント
├── types/
│   ├── line.ts                # LINE API 型定義
│   └── dify.ts                # Dify API 型定義
├── Dockerfile                 # マルチステージビルド（dev/prod）
├── docker-compose.yml         # 開発環境用 Compose 設定
├── .env.example               # 環境変数テンプレート
└── package.json
```

---

## 🔍 トラブルシューティング

### `Invalid signature`

- `LINE_CHANNEL_SECRET` が正しいか確認
- LINE Developers Console の Webhook URL が正確に設定されているか確認

### `Dify API error` / `toMail is required`

- `DIFY_API_KEY` が有効か確認
- Workflow に必須 Input がある場合は `DIFY_DEFAULT_TO_MAIL` または `DIFY_DEFAULT_INPUTS` を設定

### `Authentication failed` (LINE Messaging API)

- LINE Developers Console でアクセストークンを再発行
- `LINE_CHANNEL_ACCESS_TOKEN` を最新の値に更新

### Docker でホットリロードが効かない

- `WATCHPACK_POLLING=true` が `docker-compose.yml` に設定されているか確認
- `docker compose down && docker compose up --build` で再ビルド

### 環境変数が読み込まれない

- `.env.local` がプロジェクトルートにあるか確認
- ローカルの場合は開発サーバーを再起動（`npm run dev`）

---

## ⚠️ 制限事項

- テキストメッセージのみ対応（画像・音声・ファイルは非対応）
- 会話履歴は保存されない（Dify 側で管理）
- 1 つの LINE Bot と 1 つの Dify Bot のみ対応

---

## 📚 参考リンク

- [LINE Messaging API ドキュメント](https://developers.line.biz/ja/docs/messaging-api/)
- [Dify API ドキュメント](https://docs.dify.ai/guides/application-publishing/developing-with-apis)
- [Next.js ドキュメント](https://nextjs.org/docs)
- [Vercel ドキュメント](https://vercel.com/docs)

---

## 📄 ライセンス

このプロジェクトは [MIT License](LICENSE) の下で公開されています。
