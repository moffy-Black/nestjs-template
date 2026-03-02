# NestJS Template

`User` の CRUD API を持つ NestJS テンプレートです。DBレイヤーは Drizzle + PostgreSQL で構成しています。

## Prerequisites

- Node.js / npm
- Docker / Docker Compose
- `mise`（任意、導入済みならセットアップを簡略化できます）

## Command Policy

- このリポジトリでは `npm run` コマンドを直接実行せず、`mise run <task>` を使用してください。
- 例: `npm run test` ではなく `mise run test`

## Setup

```bash
mise trust
mise install
mise run setup
mise run up
mise run migrate
mise run start
```

- API: `http://localhost:3000`
- PostgreSQL: `localhost:5432`
- `.env` / `.env.test` には `DATABASE_URL` が必要です（`mise run setup` で `.env.example` から初期化）。

## Test

```bash
mise run migrate-test
mise run test
```

`mise run test` はテスト実行のみです。マイグレーションは含まれないため、事前に `mise run migrate-test` を実行してください。

## Task Commands

- セットアップ: `mise run setup`
- Docker 起動: `mise run up`
- Docker 停止: `mise run down`
- マイグレーション: `mise run migrate`
- テスト用DBマイグレーション: `mise run migrate-test`
- 開発起動: `mise run start`（`turbo run dev --parallel` で app と packages の watch を起動）
- テスト: `mise run test`
- フォーマット: `mise run format`
- Lint: `mise run lint`

## API

### Create User

`POST /users`

```json
{
  "name": "Taro",
  "email": "taro@example.com"
}
```

### Find All Users

`GET /users`

```json
[
  { "name": "Taro" },
  { "name": "Jiro" }
]
```

### Find User By Id

`GET /users/:id`

### Update User

`PATCH /users/:id`

```json
{
  "name": "Taro Yamada"
}
```

### Delete User

`DELETE /users/:id`

Response: `204 No Content`
