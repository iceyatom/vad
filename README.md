# Next.js + TypeScript + Docker — Guided Setup

A step-by-step template for building a production-ready web app with Next.js, TypeScript, React, and Docker.

---

## Progress

- [x] Step 1 — Initialize the Next.js project
- [x] Step 2 — Install and configure Prettier & ESLint
- [x] Step 3 — Initialize Prisma ORM
- [ ] Step 4 — Docker development environment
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
npm install --save-dev prisma dotenv
```

### Initialize

```bash
npx prisma init --datasource-provider postgresql
```

This creates three files:

- [prisma/schema.prisma](prisma/schema.prisma) — your database schema (models go here)
- [prisma.config.ts](prisma.config.ts) — Prisma CLI config, reads `DATABASE_URL` from `.env` via `dotenv`
- [.env](.env) — holds your `DATABASE_URL` connection string (never committed — already in `.gitignore`)

### Configure the connection string

Edit `.env` with your PostgreSQL connection string:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
```

### Define your first model

Add models to [prisma/schema.prisma](prisma/schema.prisma):

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
}
```

### Available database scripts

| Command | Description |
|---|---|
| `npm run db:generate` | Regenerate the Prisma Client after schema changes |
| `npm run db:migrate` | Create and apply a new migration (dev only) |
| `npm run db:push` | Push schema changes directly without a migration file |
| `npm run db:studio` | Open Prisma Studio — a visual database browser |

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
