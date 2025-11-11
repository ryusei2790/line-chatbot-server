# セットアップガイド
**LINE × Dify AI チャットボット統合ツール**

このガイドでは、プロジェクトのセットアップから本番環境へのデプロイまでの手順を説明します。

---

## 📋 目次
1. [前提条件](#前提条件)
2. [Firebase プロジェクトのセットアップ](#firebase-プロジェクトのセットアップ)
3. [LINE Developers の設定](#line-developers-の設定)
4. [Dify の設定](#dify-の設定)
5. [ローカル環境のセットアップ](#ローカル環境のセットアップ)
6. [Vercel へのデプロイ](#vercel-へのデプロイ)
7. [動作確認](#動作確認)

---

## 🔧 前提条件

以下のアカウントとツールが必要です：

- [ ] Node.js 18.x 以上
- [ ] pnpm（推奨）または npm
- [ ] Gitアカウント
- [ ] Firebaseアカウント（Googleアカウント）
- [ ] LINE Developersアカウント
- [ ] Difyアカウント
- [ ] Vercelアカウント（デプロイ用）

---

## 🔥 Firebase プロジェクトのセットアップ

### 1. Firebase プロジェクトを作成

1. [Firebase Console](https://console.firebase.google.com/) にアクセス
2. 「プロジェクトを追加」をクリック
3. プロジェクト名を入力（例: `line-dify-chatbot`）
4. Google アナリティクスは任意（無効でもOK）
5. プロジェクトを作成

### 2. Authentication を有効化

1. 左メニューから「Authentication」を選択
2. 「始める」をクリック
3. 「Sign-in method」タブで「メール/パスワード」を有効化
4. 「Users」タブで管理者ユーザーを追加
   - メールアドレス: `admin@example.com`（任意）
   - パスワード: 安全なパスワードを設定

### 3. Firestore を有効化

1. 左メニューから「Firestore Database」を選択
2. 「データベースを作成」をクリック
3. ロケーション: `asia-northeast1`（東京）を推奨
4. セキュリティルール: 「本番環境モード」を選択
5. 「有効にする」をクリック

### 4. セキュリティルールを設定

Firestore の「ルール」タブで以下を設定：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 認証が必要
    match /{document=**} {
      allow read, write: if request.auth != null;
    }

    // ログは常に書き込み可能（システムから）
    match /logs/{logId} {
      allow create: if true;
    }
  }
}
```

「公開」をクリックしてルールを保存。

### 5. Firebase 設定情報を取得

#### クライアント設定

1. プロジェクト設定（⚙️アイコン）> 「プロジェクトの設定」
2. 「全般」タブの「マイアプリ」セクションで Web アプリを追加
3. アプリのニックネーム: `Web App`
4. Firebase Hosting: チェック不要
5. 「アプリを登録」をクリック
6. 表示された設定情報をメモ：
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

#### サーバー設定（Admin SDK）

1. プロジェクト設定 > 「サービスアカウント」タブ
2. 「新しい秘密鍵の生成」をクリック
3. JSONファイルがダウンロードされる
4. 以下の情報をメモ：
   - `project_id`
   - `client_email`
   - `private_key`

---

## 📱 LINE Developers の設定

### 1. LINE Developers アカウント作成

1. [LINE Developers Console](https://developers.line.biz/) にアクセス
2. LINE アカウントでログイン
3. 利用規約に同意

### 2. プロバイダーを作成

1. 「プロバイダーを作成」をクリック
2. プロバイダー名を入力（例: `My Company`）

### 3. Messaging API チャネルを作成

1. 作成したプロバイダーを選択
2. 「新規チャネル作成」> 「Messaging API」を選択
3. 必要情報を入力：
   - チャネル名: `AI Chatbot`（任意）
   - チャネル説明: `Dify powered chatbot`
   - 大業種/小業種: 適切なものを選択
   - メールアドレス: 連絡先メールアドレス
4. 利用規約に同意して「作成」

### 4. チャネル設定

#### Channel Access Token を発行

1. 「Messaging API設定」タブを開く
2. 「チャネルアクセストークン」セクションで「発行」をクリック
3. トークンをコピーしてメモ（後で使用）

#### Channel Secret を取得

1. 「チャネル基本設定」タブを開く
2. 「Channel Secret」をコピーしてメモ

#### 自動応答メッセージを無効化

1. 「Messaging API設定」タブ
2. 「LINE公式アカウント機能」セクション
   - 応答メッセージ: **無効**
   - あいさつメッセージ: **無効**（任意）

### 5. Webhook 設定（後で実施）

Webhook URLはVercelデプロイ後に設定します。

---

## 🤖 Dify の設定

### 1. Dify アカウント作成

1. [Dify](https://dify.ai/) にアクセス
2. アカウントを作成またはログイン

### 2. Chat Bot を作成

1. ダッシュボードで「Create New App」をクリック
2. テンプレートから「Chat Bot」を選択
3. アプリ名を入力（例: `LINE Assistant`）
4. 「Create」をクリック

### 3. AI モデルを設定

1. 作成したアプリを開く
2. 「Prompt」セクションでシステムプロンプトを設定
   ```
   あなたは親切なAIアシスタントです。
   ユーザーの質問に丁寧に答えてください。
   ```
3. 「Model」セクションで使用するモデルを選択
   - OpenAI GPT-4 / GPT-3.5
   - Claude 3
   - その他のモデル

### 4. API Key を取得

1. 右上の「API」ボタンをクリック
2. 「API Keys」セクションで「Create Secret Key」
3. Key name: `Production`（任意）
4. 生成されたAPI Keyをコピーしてメモ

---

## 💻 ローカル環境のセットアップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/yourusername/line-dify-chatbot.git
cd line-dify-chatbot/code
```

### 2. 依存関係のインストール

```bash
pnpm install
```

npm の場合：
```bash
npm install
```

### 3. 環境変数の設定

`.env.local` ファイルを作成：

```bash
cp .env.local.example .env.local
```

`.env.local` を編集して、取得した認証情報を入力：

```env
# Firebase Client Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:xxxxxxxxxxxxx

# Firebase Admin SDK Configuration
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"

# Encryption Key (32 bytes hex)
ENCRYPTION_KEY=your_32_byte_hex_key_here

# Node Environment
NODE_ENV=development
```

#### 暗号化キーの生成

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開く。

### 5. ログインして設定

1. ブラウザでアプリを開く
2. Firebaseで作成した管理者アカウントでログイン
3. 「設定」タブで以下を入力：
   - Dify API Key
   - LINE Access Token
   - LINE Channel Secret
4. 「接続テスト」で各サービスの接続確認
5. 「保存」をクリック

---

## 🚀 Vercel へのデプロイ

### 1. GitHub にプッシュ

```bash
git add .
git commit -m "Initial setup"
git push origin main
```

### 2. Vercel にインポート

1. [Vercel](https://vercel.com/) にログイン
2. 「Add New...」> 「Project」をクリック
3. GitHubリポジトリを選択
4. Root Directory: `code` を指定
5. 「Deploy」をクリック

### 3. 環境変数を設定

1. Vercel ダッシュボードでプロジェクトを開く
2. 「Settings」> 「Environment Variables」
3. `.env.local` の内容をすべて追加
   - Variable Name: `NEXT_PUBLIC_FIREBASE_API_KEY`
   - Value: （値を入力）
   - Environment: Production
4. すべての環境変数を追加したら「Redeploy」

### 4. Webhook URL を設定

デプロイが完了したら、Vercel から提供されたURLを使用：

1. LINE Developers Console を開く
2. チャネルの「Messaging API設定」タブ
3. 「Webhook URL」に以下を入力：
   ```
   https://your-app-name.vercel.app/api/line/webhook
   ```
4. 「検証」をクリックして成功を確認
5. 「Webhookの利用」を**オン**に設定

---

## ✅ 動作確認

### 1. LINE でボットを友だち追加

1. LINE Developers Console の「Messaging API設定」タブ
2. 「QRコード」をスマートフォンでスキャン
3. ボットを友だち追加

### 2. メッセージを送信

ボットにメッセージを送って、AIからの応答を確認：

```
こんにちは！
```

応答が返ってくればセットアップ成功です！

### 3. ダッシュボードで確認

1. Webアプリにアクセス
2. 「ステータス」タブでサービスの状態を確認
3. 「統計」タブでメッセージ数などを確認

---

## 🐛 トラブルシューティング

### Webhook エラー

**エラー**: `Invalid signature`

**解決方法**:
- LINE Channel Secret が正しいか確認
- 環境変数が正しく設定されているか確認

### Firebase エラー

**エラー**: `Firebase configuration is invalid`

**解決方法**:
- Firebase設定情報が正しいか確認
- Firebase プロジェクトが有効化されているか確認

### Dify API エラー

**エラー**: `Dify API key is invalid`

**解決方法**:
- Dify API Key が正しいか確認
- Dify アプリが公開されているか確認
- APIレート制限に達していないか確認

---

## 📚 参考資料

- [Firebase ドキュメント](https://firebase.google.com/docs)
- [LINE Messaging API リファレンス](https://developers.line.biz/ja/reference/messaging-api/)
- [Dify ドキュメント](https://docs.dify.ai/)
- [Vercel ドキュメント](https://vercel.com/docs)

---

## 🎉 完了！

セットアップが完了しました。これで LINE から Dify AIと会話できるようになりました！

次のステップ：
- カスタムプロンプトの設定
- 会話履歴の分析
- 追加機能の実装

ご質問があれば、[GitHub Issues](https://github.com/yourusername/line-dify-chatbot/issues) でお問い合わせください。
