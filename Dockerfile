# =============================================================================
# Dockerfile — LINE Chatbot Server (Next.js)
# 開発環境と本番環境の両方に対応したマルチステージビルド
# =============================================================================

# ---- base stage ----
# 全ステージ共通のベースイメージ
FROM node:22-alpine AS base
WORKDIR /app

# package.json と lock ファイルのみをコピーしてキャッシュを活かす
COPY package.json package-lock.json ./

# ---- development stage ----
# docker-compose の dev 環境で使用するステージ
FROM base AS development

# npm install を使用（package-lock.json が package.json と差異がある場合も対応）
RUN npm install

# ソースコードをコピー（docker-compose でボリュームマウントする場合は上書きされる）
COPY . .

EXPOSE 3000

# ホットリロード対応の開発サーバーを起動
CMD ["npm", "run", "dev"]

# ---- builder stage ----
# 本番用ビルドを行うステージ
FROM base AS builder

RUN npm ci

COPY . .

# Next.js の本番ビルドを実行
RUN npm run build

# ---- production stage ----
# 最小限のファイルのみを含む本番用イメージ
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# 本番用依存関係のみインストール
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ビルド成果物のみをコピー
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.mjs ./next.config.mjs

EXPOSE 3000

CMD ["npm", "run", "start"]
