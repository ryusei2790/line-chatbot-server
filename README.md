# LINE × Dify AI チャットボット統合ツール

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16.0.0-black)
![React](https://img.shields.io/badge/React-19.2.0-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6)
![License](https://img.shields.io/badge/license-MIT-green.svg)

LINE Messaging API と Dify を連携させ、簡単にAIチャットボットを構築できるプラットフォーム

[デモ](#) | [ドキュメント](./docs/) | [API仕様](./docs/api-reference.md)

</div>

---

## 📌 概要

LINE × Dify AI チャットボット統合ツールは、LINE公式アカウントとDify AIプラットフォームを接続し、ノーコード/ローコードでAIチャットボットを構築できるWebアプリケーションです。

### 主な特徴

- **🚀 簡単セットアップ**: APIキーを入力するだけで即座にチャットボットが動作
- **🎨 美しいUI**: shadcn/ui を使用した洗練されたダッシュボード
- **📊 リアルタイム監視**: メッセージ数、応答時間、エラー率などをリアルタイムで確認
- **🔒 セキュア**: Firebase Authentication + 暗号化されたAPI認証情報
- **📈 スケーラブル**: Vercel Serverless + Firebase で自動スケーリング
- **🌙 ダークモード**: ライト/ダークテーマ対応

---

## 🎯 フェーズ計画

### フェーズ1: 基本機能実装（現在）
- [x] ダッシュボードUI設計・実装
- [x] プロジェクトドキュメント作成
- [ ] LINE Webhook処理
- [ ] Dify API連携
- [ ] Firebase統合（認証・Firestore）
- [ ] 会話履歴保存

### フェーズ2: マルチテナント対応（計画中）
- [ ] ユーザー登録・ログイン画面
- [ ] テナント分離機能
- [ ] Web UIでのAPIキー設定
- [ ] ボット設定管理

### フェーズ3: 高度な機能（将来）
- [ ] 会話分析ダッシュボード
- [ ] A/Bテスト機能
- [ ] カスタムワークフロー
- [ ] 複数チャネル対応（Slack、Discord等）

---

## 🛠️ 技術スタック

### フロントエンド
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19 + shadcn/ui
- **Styling**: Tailwind CSS 4.1.9
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Charts**: Recharts

### バックエンド
- **Runtime**: Next.js API Routes (Serverless)
- **Language**: TypeScript 5
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **APIs**: LINE Messaging API, Dify API

### インフラ
- **Hosting**: Vercel
- **Database**: Firebase Firestore
- **Auth**: Firebase Authentication
- **Package Manager**: pnpm

---

## 📦 セットアップ

### 前提条件

- Node.js 18.x 以上
- pnpm (推奨) または npm
- Firebase プロジェクト
- LINE Developers アカウント
- Dify API アカウント

### インストール

```bash
# リポジトリのクローン
git clone https://github.com/yourusername/line-dify-chatbot.git
cd line-dify-chatbot/code

# 依存関係のインストール
pnpm install

# 環境変数の設定
cp .env.local.example .env.local
# .env.local を編集してAPIキーを設定
```

### 環境変数の設定

`.env.local` ファイルに以下の環境変数を設定してください：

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
```

### 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

### ビルド

```bash
pnpm build
pnpm start
```

---

## 🚀 デプロイ

### Vercel へのデプロイ

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/line-dify-chatbot)

または、手動でデプロイ：

```bash
# Vercel CLI のインストール
npm i -g vercel

# デプロイ
vercel --prod
```

### 環境変数の設定（Vercel）

Vercel Dashboard で以下の環境変数を設定：

1. Settings → Environment Variables
2. 上記の環境変数をすべて追加
3. Environment: Production
4. Redeploy

---

## 📖 使い方

### 1. Firebase プロジェクトのセットアップ

1. [Firebase Console](https://console.firebase.google.com/) でプロジェクトを作成
2. Authentication を有効化（Email/Password認証）
3. Firestore を有効化
4. プロジェクト設定から認証情報を取得

### 2. LINE Developers の設定

1. [LINE Developers Console](https://developers.line.biz/) でチャネルを作成
2. Messaging API を有効化
3. Channel Access Token を発行
4. Webhook URL を設定: `https://your-domain.vercel.app/api/line/webhook`
5. Webhook を有効化

### 3. Dify API の設定

1. [Dify](https://dify.ai/) でアカウントを作成
2. Chat Bot を作成
3. API Key を発行

### 4. ダッシュボードでの設定

1. アプリにアクセスしてログイン
2. 「設定」タブで各APIキーを入力
3. 「接続テスト」でテスト
4. 「保存」をクリック

### 5. LINE で動作確認

LINE 公式アカウントにメッセージを送信して、AIからの応答を確認します。

---

## 📂 プロジェクト構造

```
code/
├── app/                      # Next.js App Router
│   ├── api/                  # API Routes
│   │   ├── line/             # LINE関連API
│   │   ├── dify/             # Dify関連API
│   │   ├── settings/         # 設定API
│   │   └── stats/            # 統計API
│   ├── layout.tsx            # ルートレイアウト
│   ├── page.tsx              # ダッシュボード
│   └── globals.css           # グローバルスタイル
├── components/               # Reactコンポーネント
│   ├── ui/                   # shadcn/ui コンポーネント
│   └── theme-provider.tsx    # テーマプロバイダー
├── lib/                      # ユーティリティ
│   ├── firebase/             # Firebase関連
│   │   ├── config.ts         # Firebase初期化
│   │   ├── auth.ts           # 認証機能
│   │   └── firestore.ts      # Firestore操作
│   ├── encryption.ts         # 暗号化ユーティリティ
│   └── utils.ts              # 汎用ユーティリティ
├── types/                    # TypeScript型定義
│   ├── line.ts               # LINE API型
│   ├── dify.ts               # Dify API型
│   └── database.ts           # Firestore型
├── hooks/                    # カスタムフック
│   ├── use-toast.ts          # トースト通知
│   └── use-mobile.ts         # モバイル判定
├── docs/                     # ドキュメント
│   ├── requirements.md       # 要件定義書
│   ├── technical-specs.md    # 技術仕様書
│   ├── implementation-log.md # 実装ログ
│   └── api-reference.md      # API仕様書
├── public/                   # 静的ファイル
├── .env.local.example        # 環境変数テンプレート
├── next.config.mjs           # Next.js設定
├── package.json              # 依存関係
└── tsconfig.json             # TypeScript設定
```

---

## 🔧 開発

### コマンド

```bash
# 開発サーバー起動
pnpm dev

# ビルド
pnpm build

# 本番環境起動
pnpm start

# リント
pnpm lint

# 型チェック
pnpm type-check
```

### コーディング規約

- **言語**: TypeScript（厳密モード）
- **スタイル**: Prettier + ESLint
- **コミット**: Conventional Commits
- **ブランチ**: Git Flow

---

## 📊 機能一覧

### 実装済み ✅

- [x] ダッシュボードUI
- [x] レスポンシブデザイン
- [x] ダークモード
- [x] プロジェクトドキュメント

### 実装中 🔄

- [ ] LINE Webhook処理
- [ ] Dify API連携
- [ ] Firebase統合
- [ ] 設定管理API

### 計画中 📋

- [ ] 会話履歴表示
- [ ] 統計グラフ
- [ ] ログビューアー
- [ ] ユーザー管理

---

## 🐛 トラブルシューティング

### よくある問題

#### 1. Firebase接続エラー

```
Error: Firebase configuration is invalid
```

**解決方法**:
- `.env.local` の Firebase 設定を確認
- Firebase Console でプロジェクトが有効か確認

#### 2. LINE Webhook エラー

```
Error: Invalid signature
```

**解決方法**:
- LINE Channel Secret が正しいか確認
- Webhook URL が正しく設定されているか確認

#### 3. Dify API エラー

```
Error: Dify API key is invalid
```

**解決方法**:
- Dify API Key が正しいか確認
- API の使用制限に達していないか確認

---

## 📚 ドキュメント

詳細なドキュメントは [`docs/`](./docs/) フォルダにあります：

- [要件定義書](./docs/requirements.md) - プロジェクトの全体要件
- [技術仕様書](./docs/technical-specs.md) - アーキテクチャと技術詳細
- [実装ログ](./docs/implementation-log.md) - 開発進捗の記録
- [API リファレンス](./docs/api-reference.md) - API仕様とエンドポイント

---

## 🤝 コントリビューション

コントリビューションを歓迎します！

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 ライセンス

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👤 作者

**Your Name**

- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 謝辞

- [Next.js](https://nextjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Firebase](https://firebase.google.com/)
- [LINE Messaging API](https://developers.line.biz/)
- [Dify](https://dify.ai/)

---

## 📝 更新履歴

### v1.0.0 (2025-11-11)
- 初回リリース
- ダッシュボードUI実装
- プロジェクトドキュメント作成

---

<div align="center">

Made with ❤️ by [Your Name]

[⬆ トップに戻る](#line--dify-ai-チャットボット統合ツール)

</div>
