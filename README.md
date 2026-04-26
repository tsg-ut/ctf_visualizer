# CTF Visualizer

CTFのスコアや状況をリアルタイムに可視化するためのシステムです。

## プロジェクト構成

pnpmを使用したモノレポ構成になっています。

- **`apps/server`**: バックエンドサーバー (tRPC, Prisma, WebSocket)
- **`apps/web`**: 一般ユーザー向けダッシュボード (Next.js)
- **`apps/live`**: 配信・会場投影用ライブビュー (Next.js)
- **`packages/shared`**: 各パッケージで共有される型定義とZodスキーマ

## セットアップ

### 1. 依存関係のインストール
```bash
pnpm install
```

### 2. 環境変数の設定
`apps/server/.env.example` を `apps/server/.env` に、`apps/live/.env.example` を `apps/live/.env` にコピーし、CTFdのURLやAPIトークンを設定してください。

### 3. データベースの準備
```bash
pnpm db:push
```

## 開発コマンド

ルートディレクトリで以下のコマンドを実行できます。

- **全ての開発サーバーを起動**: `pnpm dev`
- **サーバーのみ起動**: `pnpm dev:server`
- **Web (3000番) のみ起動**: `pnpm dev:web`
- **Live (3001番) のみ起動**: `pnpm dev:live`
- **全てのパッケージをビルド**: `pnpm build`
- **Liveビューを本番モードで起動**: `pnpm start:live`
