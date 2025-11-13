# デプロイガイド

LINE Dify WebhookをVercelにデプロイする手順を説明します。

## 前提条件

- GitHubアカウント
- Vercelアカウント（[vercel.com](https://vercel.com)で無料登録）
- LINE Developersアカウント
- Difyアカウント

## ステップ1: 環境変数の準備

デプロイ前に、以下の情報を準備してください：

### LINE Platform

1. [LINE Developers Console](https://developers.line.biz/console/)にアクセス
2. チャネルを作成または選択
3. 以下をメモ：
   - **Channel Access Token** (Channel settings > Messaging API > Channel access token)
   - **Channel Secret** (Channel settings > Basic settings > Channel secret)

### Dify API

1. [Dify Console](https://cloud.dify.ai)にアクセス
2. Chat Botを作成
3. 以下をメモ：
   - **API Key** (Settings > API Access > Secret Key)

## ステップ2: Vercelへのデプロイ

### 方法A: Vercel CLIを使用（推奨）

```bash
# 1. Vercel CLIをインストール
npm install -g vercel

# 2. プロジェクトディレクトリに移動
cd /path/to/code

# 3. Vercelにログイン
vercel login

# 4. デプロイ（初回）
vercel

# プロンプトに従って入力:
# - Set up and deploy "~/path/to/code"? [Y/n] → Y
# - Which scope do you want to deploy to? → 自分のアカウントを選択
# - Link to existing project? [y/N] → N
# - What's your project's name? → line-dify-webhook (任意の名前)
# - In which directory is your code located? → ./ (Enterキーを押す)

# 5. 本番環境にデプロイ
vercel --prod
```

### 方法B: GitHub連携を使用

1. **GitHubリポジトリにプッシュ**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/line-dify-webhook.git
git push -u origin main
```

2. **Vercelで新規プロジェクトを作成**

- [Vercel Dashboard](https://vercel.com/dashboard)にアクセス
- 「Add New...」→「Project」をクリック
- GitHubリポジトリを接続
- リポジトリを選択
- 「Import」をクリック

## ステップ3: 環境変数の設定

### Vercel Dashboard から設定

1. プロジェクトページで「Settings」タブをクリック
2. 左メニューから「Environment Variables」を選択
3. 以下の環境変数を追加：

| Name | Value | Environment |
|------|-------|-------------|
| `LINE_CHANNEL_ACCESS_TOKEN` | あなたのLINE Channel Access Token | Production |
| `LINE_CHANNEL_SECRET` | あなたのLINE Channel Secret | Production |
| `DIFY_API_KEY` | あなたのDify API Key | Production |
| `DIFY_API_URL` | `https://api.dify.ai/v1` | Production |
| `DIFY_DEFAULT_TO_MAIL` | （任意）Workflowで固定の宛先メールが必要な場合 | Production |
| `DIFY_DEFAULT_INPUTS` | （任意）JSON文字列でWorkflowの追加入力を渡す場合 | Production |

4. 「Save」をクリック

### Vercel CLI から設定（代替方法）

```bash
vercel env add LINE_CHANNEL_ACCESS_TOKEN
# プロンプトで値を入力し、Productionを選択

vercel env add LINE_CHANNEL_SECRET
# プロンプトで値を入力し、Productionを選択

vercel env add DIFY_API_KEY
# プロンプトで値を入力し、Productionを選択

vercel env add DIFY_API_URL
# 値: https://api.dify.ai/v1

vercel env add DIFY_DEFAULT_TO_MAIL
# Workflowで固定の宛先を使う場合のみ設定

vercel env add DIFY_DEFAULT_INPUTS
# JSON文字列 (例: {"language":"ja","toMail":"foo@example.com"})
```

## ステップ4: 再デプロイ

環境変数を設定した後、再デプロイが必要です：

```bash
vercel --prod
```

または、Vercel Dashboard から:
1. 「Deployments」タブをクリック
2. 最新のデプロイメントの右側にある「...」メニューをクリック
3. 「Redeploy」を選択

## ステップ5: Webhook URLの設定

デプロイが完了したら、VercelからURLを取得します（例: `https://line-dify-webhook.vercel.app`）

### LINE Developers Consoleで設定

1. [LINE Developers Console](https://developers.line.biz/console/)にアクセス
2. チャネルを選択
3. 「Messaging API」タブをクリック
4. 「Webhook settings」セクションで:
   - **Webhook URL**: `https://your-domain.vercel.app/api/line/webhook`
   - 「Verify」ボタンをクリックして接続を確認
   - 「Use webhook」をONに設定
5. 「Auto-reply messages」をOFFに設定（LINEの自動返信を無効化）

## ステップ6: 動作確認

### 1. ステータスページの確認

ブラウザで `https://your-domain.vercel.app` にアクセスし、以下のページが表示されることを確認：

```
LINE Dify Webhook
✓ Webhook is active
```

### 2. LINE Botのテスト

1. LINE公式アカウントを友だち追加（QRコードはLINE Developers Consoleで確認可能）
2. メッセージを送信（例: 「こんにちは」）
3. Dify APIからの応答が返ってくることを確認

### 3. ログの確認

Vercel Dashboardで「Logs」タブからリアルタイムログを確認：

```
POST /api/line/webhook 200
```

エラーが発生している場合は、ログでエラーメッセージを確認できます。

## トラブルシューティング

### エラー: "Missing required environment variables"

**原因**: 環境変数が設定されていない

**解決方法**:
1. Vercel Dashboard → Settings → Environment Variables を確認
2. 全ての環境変数が Production に設定されているか確認
3. 再デプロイ

### エラー: "Invalid signature"

**原因**: LINE Channel Secretが間違っている

**解決方法**:
1. LINE Developers Console で Channel Secret を確認
2. Vercelの環境変数 `LINE_CHANNEL_SECRET` を更新
3. 再デプロイ

### エラー: "Failed to reply to LINE"

**原因**: LINE Channel Access Tokenが間違っているか期限切れ（ログには `Authentication failed. Confirm that the access token in the authorization header is valid.` と表示）

**解決方法**:
1. LINE Developers Console で Channel Access Token を確認
2. 必要であれば再発行
3. Vercelの環境変数 `LINE_CHANNEL_ACCESS_TOKEN` を更新
4. 再デプロイ

### エラー: "Dify API error"

**原因**: Dify API Keyが間違っているか無効

**解決方法**:
1. Dify Console で API Key を確認
2. 必要であれば再発行
3. Vercelの環境変数 `DIFY_API_KEY` を更新
4. 再デプロイ
5. WorkflowのInput Form（例: `toMail`）が必須の場合は `DIFY_DEFAULT_TO_MAIL` や `DIFY_DEFAULT_INPUTS` を設定、またはLINEメッセージにメールアドレスを含める

### Webhookが応答しない

**確認項目**:
1. Webhook URLが正しく設定されているか（`/api/line/webhook`まで含む）
2. Webhookが有効化されているか（Use webhook: ON）
3. LINE公式アカウントが友だち追加されているか
4. Vercel Logsにエラーが出ていないか

## カスタムドメインの設定（オプション）

独自ドメインを使用したい場合：

1. Vercel Dashboard → Settings → Domains
2. 「Add」ボタンをクリック
3. ドメイン名を入力（例: `linebot.example.com`）
4. DNSレコードを設定（Vercelの指示に従う）
5. LINE Developers ConsoleでWebhook URLを更新

## セキュリティのベストプラクティス

1. **環境変数の管理**
   - 環境変数は絶対にGitにコミットしない
   - `.env.local`は`.gitignore`に含まれていることを確認

2. **アクセス制限**
   - Vercelの環境変数は暗号化されて保存される
   - プロジェクトへのアクセス権限を適切に管理

3. **定期的な更新**
   - 依存関係を定期的に更新
   - API KeyやTokenを定期的にローテーション

4. **ログ監視**
   - Vercel Logsで異常なアクセスがないか定期的に確認
   - エラー率が高い場合はAPI設定を見直す

## 本番運用の注意事項

1. **レート制限**
   - LINE Messaging API: 月1,000メッセージまで無料
   - Dify API: プランに応じた制限あり
   - Vercel: Hobbyプランは月100GBまでの帯域幅

2. **コスト管理**
   - Vercelの使用量を定期的に確認
   - 必要に応じてProプランへのアップグレードを検討

3. **バックアップ**
   - GitHubにコードをバックアップ
   - 環境変数の値を安全な場所に保存

## 更新とメンテナンス

### コードの更新

```bash
# 1. 変更をコミット
git add .
git commit -m "Update webhook logic"
git push

# 2. Vercelが自動的に再デプロイ（GitHub連携の場合）

# または、手動でデプロイ
vercel --prod
```

### 依存関係の更新

```bash
# 依存関係の更新確認
npm outdated

# 更新
npm update

# package-lock.jsonをコミット
git add package-lock.json
git commit -m "Update dependencies"
vercel --prod
```

## サポート

問題が解決しない場合：

1. [Vercel Documentation](https://vercel.com/docs)
2. [LINE Messaging API Documentation](https://developers.line.biz/ja/docs/messaging-api/)
3. [Dify API Documentation](https://docs.dify.ai/)
4. [GitHub Issues](https://github.com/YOUR_USERNAME/line-dify-webhook/issues)

## まとめ

このガイドに従うことで、LINE Dify WebhookをVercelに簡単にデプロイできます。
環境変数の設定とWebhook URLの設定を正しく行えば、すぐにLINE BotとDify APIの連携が動作します。
