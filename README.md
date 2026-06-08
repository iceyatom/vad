# Next.js + TypeScript + Docker — Guided Setup

A step-by-step template for building a production-ready web app with Next.js, TypeScript, React, and Docker.

---

## Progress

- [x] Step 1 — Initialize the Next.js project
- [x] Step 2 — Install and configure Prettier & ESLint
- [x] Step 3 — Initialize Prisma ORM
- [x] Step 4 — Docker MySQL container
- [ ] Step 5 — ...

---

## Step 1 — Initialize the Next.js project

The project was bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app) using the following options:

```bash
npx create-next-app@latest
```

Options selected during setup:

| Option | Choice |
|---|---|
| TypeScript | Yes |
| ESLint | Yes |
| Tailwind CSS | Yes |
| `src/` directory | Yes |
| App Router | Yes |
| Turbopack for `next dev` | Yes |
| Import alias | No (default `@/*`) |

This produces the base project with:

- [Next.js 16](https://nextjs.org/docs) — React framework with App Router
- [React 19](https://react.dev) — UI library
- [TypeScript 5](https://www.typescriptlang.org) — static typing
- [Tailwind CSS 4](https://tailwindcss.com) — utility-first CSS

---

## Step 2 — Install and configure Prettier & ESLint

### Install Prettier

```bash
npm install --save-dev prettier prettier-plugin-tailwindcss
```

`prettier-plugin-tailwindcss` automatically sorts Tailwind class names according to the recommended order.

### Configure Prettier

Create [.prettierrc](.prettierrc) in the project root:

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "es5",
  "tabWidth": 2,
  "printWidth": 80,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### ESLint

ESLint was included during `create-next-app` setup. Its config lives in [eslint.config.mjs](eslint.config.mjs) and uses `eslint-config-next`, which bundles rules for Next.js, React, and TypeScript out of the box.

### Available scripts

All commands run from the project root.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server at [http://localhost:3000](http://localhost:3000) |
| `npm run build` | Compile a production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm run format` | Auto-format all source files with Prettier |
| `npm run check` | Check formatting without writing changes |

---

## Step 3 — Initialize Prisma ORM

### Install

```bash
npm install @prisma/client
npm install --save-dev prisma@6 dotenv
```

> Prisma 7 does not have a MySQL driver adapter yet. Pin to Prisma 6 for native MySQL support.

### Initialize

```bash
npx prisma init --datasource-provider mysql
```

This creates three files:

- [prisma/schema.prisma](prisma/schema.prisma) — your database schema (models go here)
- [prisma.config.ts](prisma.config.ts) — Prisma CLI config; handles migration URL and seed command
- [.env](.env) — holds connection strings (never committed — already in `.gitignore`)

### Configure the connection string

Edit `.env` with your MySQL connection strings. The shadow database is a temporary database Prisma uses internally during `migrate dev` to detect schema drift:

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3307/DATABASE"
SHADOW_DATABASE_URL="mysql://USER:PASSWORD@HOST:3307/DATABASE_shadow"
```

The `shadowDatabaseUrl` lives in [prisma.config.ts](prisma.config.ts) (not the schema) and `DATABASE_URL` stays in the schema's `datasource` block:

```prisma
datasource db {
  provider          = "mysql"
  url               = env("DATABASE_URL")
  shadowDatabaseUrl = env("SHADOW_DATABASE_URL")
}
```

### Define your first model

Add models to [prisma/schema.prisma](prisma/schema.prisma). This project's initial model:

```prisma
model Account {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Available database scripts

| Command | Description |
|---|---|
| `npm run db:generate` | Regenerate the Prisma Client after schema changes |
| `npm run db:migrate` | Create and apply a new migration (dev only) |
| `npm run db:push` | Push schema changes directly without a migration file |
| `npm run db:studio` | Open Prisma Studio — a visual database browser |

### Resetting and reseeding

```bash
npx prisma migrate reset
```

This drops the database, reapplies all migrations, and **automatically runs the seed file** at the end. No extra step needed — the seed command is configured in [prisma.config.ts](prisma.config.ts) under `migrations.seed` and Prisma calls it as part of the reset flow. Pass `--skip-seed` to reset without seeding.

### Typical workflow

```bash
# 1. Edit prisma/schema.prisma
# 2. Create and apply a migration
npm run db:migrate   # prompts for a migration name

# 3. Regenerate the client (migrate does this automatically, but run manually after db:push)
npm run db:generate
```

### Using the Prisma Client in code

The generated client is output to `src/generated/prisma` (excluded from git via `.gitignore`).

```ts
import { PrismaClient } from "@/generated/prisma";

const prisma = new PrismaClient();
```

In Next.js, instantiate a single shared client to avoid exhausting the connection pool in development:

```ts
// src/lib/prisma.ts
import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

---

## Step 4 — Docker MySQL container

The local database runs in a Docker container. The credentials and port are set in [.env](.env) and match the `DATABASE_URL` automatically.

### Start the container

```bash
docker run -d --name vad --env-file .env -p 3307:3306 mysql:8.0
```

| Flag | Purpose |
|---|---|
| `-d` | Run in the background (detached) |
| `--name vad` | Container name |
| `--env-file .env` | Seeds `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` into the container |
| `-p 3307:3306` | Maps host port `3307` → container port `3306` |

### Connection

The `DATABASE_URL` in `.env` already points at this container:

```env
DATABASE_URL="mysql://app:app@localhost:3307/vad"
SHADOW_DATABASE_URL="mysql://app:app@localhost:3307/vad_shadow"
```

### One-time database setup (required for Prisma migrations)

After the container is running, connect to MySQL as root and run these commands once to create the shadow database and grant the `app` user the permissions Prisma needs to run migrations:

```bash
docker exec -it vad mysql -u root -proot
```

Then inside the MySQL terminal:

```sql
CREATE DATABASE vad_shadow;

GRANT CREATE, ALTER, DROP, INDEX, REFERENCES ON `vad`.* TO 'app'@'%';

GRANT CREATE, ALTER, DROP, INDEX, REFERENCES ON `vad_shadow`.* TO 'app'@'%';
```

The shadow database (`vad_shadow`) is a temporary database Prisma uses internally during `migrate dev` to detect schema drift — it is never written to by the app.

### Common container commands

```bash
docker stop vad       # stop the container
docker start vad      # restart it
docker rm vad         # remove the container (data is lost unless a volume is mounted)
docker logs vad       # view MySQL logs
```

---

## Project structure

```
vad/
├── prisma/
│   └── schema.prisma     # Database schema and models
├── src/
│   ├── app/              # App Router pages and layouts
│   └── generated/prisma/ # Generated Prisma Client (git-ignored)
├── public/               # Static assets
├── .env                  # DATABASE_URL and secrets (git-ignored)
├── prisma.config.ts      # Prisma CLI config
├── .prettierrc           # Prettier config
├── eslint.config.mjs     # ESLint config
├── tsconfig.json         # TypeScript config
└── package.json
```
