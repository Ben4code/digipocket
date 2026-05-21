# 🚀 DevStash — Project Overview

> **Centralized Developer Knowledge Hub** for code snippets, AI prompts, docs, commands & more.
>
> *Store Smarter. Build Faster.*

---

## Table of Contents

- [Problem Statement](#-problem-statement)
- [Target Users](#-target-users)
- [Core Features](#-core-features)
- [Data Model](#-data-model-prisma)
- [Entity Relationship Diagram](#-entity-relationship-diagram)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [API Architecture](#-api-architecture)
- [Auth Flow](#-auth-flow)
- [AI Feature Flow](#-ai-feature-flow)
- [Monetization](#-monetization)
- [UI / UX](#-ui--ux)
- [Environment Variables](#-environment-variables)
- [Development Workflow](#-development-workflow)
- [Roadmap](#-roadmap)
- [Status](#-status)

---

## 📌 Problem Statement

Developers keep their essentials scattered across dozens of tools:

| What                    | Where it ends up            |
| ----------------------- | --------------------------- |
| 📝 Code snippets       | VS Code, Notion, GitHub Gists |
| 🤖 AI prompts          | Chat histories              |
| 📄 Context files       | Buried in project folders   |
| 🔗 Useful links        | Browser bookmarks           |
| 📚 Documentation       | Random local folders        |
| ⌨️ Terminal commands   | `.txt` files, bash history  |
| 🧩 Project templates   | Gists, scattered repos      |

This creates **context switching**, **lost knowledge**, and **inconsistent workflows**.

**DevStash provides ONE searchable, AI‑enhanced hub for all developer knowledge & resources.**

---

## 🧑‍💻 Target Users

| Persona                      | Key Needs                                      |
| ---------------------------- | ---------------------------------------------- |
| 👨‍💻 Everyday Developer       | Quick access to snippets, commands, links      |
| 🤖 AI‑First Developer        | Store & organize prompts, workflows, contexts  |
| 🎓 Content Creator / Educator | Save course notes, reusable code blocks        |
| 🔧 Full‑Stack Builder        | Patterns, boilerplates, API references         |

---

## ✨ Core Features

### A) Items & System Item Types

Every piece of knowledge is an **Item**. Items belong to one of these built‑in types:

| Type      | Icon | Description                        |
| --------- | ---- | ---------------------------------- |
| Snippet   | `<>` | Code blocks with syntax highlight  |
| Prompt    | 🤖   | AI prompts & system instructions   |
| Note      | 📝   | Markdown‑formatted text            |
| Command   | ⌨️   | Terminal / CLI commands             |
| File      | 📁   | Uploaded documents & templates     |
| Image     | 🖼️   | Screenshots, diagrams, assets      |
| URL       | 🔗   | Bookmarked links with metadata     |

> **Pro users** can create **custom item types** with their own icons and colors.

### B) Collections

Organize items into named groups — **mixed item types allowed**.

Examples: *React Patterns*, *Context Files*, *Python Snippets*, *Interview Prep*

### C) Search

Full‑text search powered by PostgreSQL across:

- Content body
- Tags
- Titles
- Item types

### D) Authentication

| Method           | Provider                                                        |
| ---------------- | --------------------------------------------------------------- |
| Email + Password | [bcrypt](https://www.npmjs.com/package/bcryptjs) hashed         |
| GitHub OAuth     | [NextAuth.js](https://authjs.dev/) GitHub provider              |

### E) Additional Features

- ⭐ Favorites & 📌 pinned items
- 🕑 Recently used / accessed
- 📥 Import from files (JSON, Markdown)
- ✏️ Markdown editor with live preview (text‑based items)
- 📤 File uploads — images, docs, templates (via Cloudflare R2)
- 📦 Export (JSON / ZIP)
- 🌙 Dark mode (default)

### F) AI Superpowers

| Feature              | Description                                    |
| -------------------- | ---------------------------------------------- |
| 🏷️ Auto‑tagging     | Suggest relevant tags from content             |
| 📄 AI Summaries      | Generate concise summary of any item           |
| 💡 Explain Code      | Natural language explanation of code snippets   |
| ⚡ Prompt Optimizer  | Improve & refine AI prompts                    |

> AI powered by [**OpenAI**](https://platform.openai.com/) — `gpt-4.1-nano`

---

## 🗄️ Data Model (Prisma)

> This schema is a starting point and **will evolve** as features are built.

```prisma
// ──────────────────────────────────────────
// datasource & generator
// ──────────────────────────────────────────

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ──────────────────────────────────────────
// Auth Models (NextAuth v5)
// ──────────────────────────────────────────

model User {
  id                   String    @id @default(cuid())
  name                 String?
  email                String    @unique
  emailVerified        DateTime?
  image                String?
  password             String?   // null for OAuth‑only users

  // Billing
  isPro                Boolean   @default(false)
  stripeCustomerId     String?   @unique
  stripeSubscriptionId String?   @unique

  // Relations
  accounts             Account[]
  items                Item[]
  itemTypes            ItemType[]
  collections          Collection[]
  tags                 Tag[]

  createdAt            DateTime  @default(now())
  updatedAt            DateTime  @updatedAt
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

// ──────────────────────────────────────────
// Core Domain Models
// ──────────────────────────────────────────

model Item {
  id           String   @id @default(cuid())
  title        String
  contentType  String   // "text" | "file"
  content      String?  @db.Text  // used for text‑based types
  fileUrl      String?            // R2 object URL
  fileName     String?
  fileSize     Int?
  url          String?            // for URL‑type items
  description  String?  @db.Text
  isFavorite   Boolean  @default(false)
  isPinned     Boolean  @default(false)
  language     String?            // programming language (for syntax highlighting)
  lastUsedAt   DateTime?          // tracks "recently used"

  // Relations
  userId       String
  user         User       @relation(fields: [userId], references: [id], onDelete: Cascade)

  typeId       String
  type         ItemType   @relation(fields: [typeId], references: [id])

  collectionId String?
  collection   Collection? @relation(fields: [collectionId], references: [id], onDelete: SetNull)

  tags         ItemTag[]

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId])
  @@index([typeId])
  @@index([collectionId])
  @@index([userId, isFavorite])
  @@index([userId, isPinned])
}

model ItemType {
  id       String   @id @default(cuid())
  name     String
  icon     String?  // emoji or icon identifier
  color    String?  // hex color for UI badges
  isSystem Boolean  @default(false)  // true = built‑in, cannot delete

  // null userId = system type; set userId = custom (Pro) type
  userId   String?
  user     User?    @relation(fields: [userId], references: [id], onDelete: Cascade)

  items    Item[]

  @@unique([name, userId])  // unique type name per user (+ system)
  @@index([userId])
}

model Collection {
  id          String   @id @default(cuid())
  name        String
  description String?  @db.Text
  isFavorite  Boolean  @default(false)

  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  items       Item[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([name, userId])  // unique collection name per user
  @@index([userId])
}

model Tag {
  id     String    @id @default(cuid())
  name   String

  userId String
  user   User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  items  ItemTag[]

  @@unique([name, userId])  // unique tag name per user
  @@index([userId])
}

// ──────────────────────────────────────────
// Join Table
// ──────────────────────────────────────────

model ItemTag {
  itemId String
  tagId  String

  item   Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag    Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
  @@index([tagId])
}
```

### Key improvements over initial draft

| Change | Rationale |
| ------ | --------- |
| Added `Account` model | Required by NextAuth v5 for OAuth providers |
| Added `name`, `image`, `emailVerified` on `User` | Standard NextAuth fields for profile display |
| Added `onDelete: Cascade` | Prevents orphaned records when a user or item is deleted |
| Added `@@index` on foreign keys | Critical for query performance at scale |
| Added `@@unique` constraints | Prevents duplicate tag names, collection names, and type names per user |
| Added `lastUsedAt` on `Item` | Powers the "recently used" feature without a separate table |
| Used `@db.Text` for long content | PostgreSQL `TEXT` type for unlimited content length |
| Made `stripeCustomerId` unique | Stripe requires a 1:1 mapping |

---

## 🔗 Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : "has"
    USER ||--o{ ITEM : "owns"
    USER ||--o{ ITEM_TYPE : "creates custom"
    USER ||--o{ COLLECTION : "organizes"
    USER ||--o{ TAG : "defines"

    ITEM }o--|| ITEM_TYPE : "is typed as"
    ITEM }o--o| COLLECTION : "belongs to"
    ITEM ||--o{ ITEM_TAG : "has"
    TAG  ||--o{ ITEM_TAG : "applied to"

    USER {
        string id PK
        string email UK
        string name
        string password
        boolean isPro
        string stripeCustomerId UK
    }

    ACCOUNT {
        string id PK
        string userId FK
        string provider
        string providerAccountId
    }

    ITEM {
        string id PK
        string title
        string contentType
        string content
        string fileUrl
        string language
        boolean isFavorite
        boolean isPinned
        datetime lastUsedAt
        string userId FK
        string typeId FK
        string collectionId FK
    }

    ITEM_TYPE {
        string id PK
        string name
        string icon
        string color
        boolean isSystem
        string userId FK
    }

    COLLECTION {
        string id PK
        string name
        string description
        boolean isFavorite
        string userId FK
    }

    TAG {
        string id PK
        string name
        string userId FK
    }

    ITEM_TAG {
        string itemId PK_FK
        string tagId PK_FK
    }
```

---

## 🧱 Tech Stack

| Category       | Choice                                                                 | Docs |
| -------------- | ---------------------------------------------------------------------- | ---- |
| Framework      | **Next.js 15** (App Router, React 19)                                  | [nextjs.org](https://nextjs.org/docs) |
| Language       | TypeScript                                                             | [typescriptlang.org](https://www.typescriptlang.org/docs/) |
| Database       | Neon PostgreSQL + Prisma ORM                                           | [neon.tech](https://neon.tech/docs) · [prisma.io](https://www.prisma.io/docs) |
| Caching        | Redis *(optional, add when needed)*                                    | [upstash.com](https://upstash.com/docs/redis) |
| File Storage   | Cloudflare R2 (S3‑compatible)                                         | [developers.cloudflare.com/r2](https://developers.cloudflare.com/r2/) |
| CSS / UI       | Tailwind CSS v4 + shadcn/ui                                            | [tailwindcss.com](https://tailwindcss.com/docs) · [ui.shadcn.com](https://ui.shadcn.com/) |
| Auth           | NextAuth v5 (Auth.js) — Email + GitHub                                 | [authjs.dev](https://authjs.dev/) |
| AI             | OpenAI `gpt-4.1-nano`                                                  | [platform.openai.com](https://platform.openai.com/docs) |
| Payments       | Stripe (Checkout + Webhooks)                                           | [stripe.com/docs](https://stripe.com/docs) |
| Deployment     | Vercel                                                                 | [vercel.com/docs](https://vercel.com/docs) |
| Monitoring     | Sentry *(add later)*                                                   | [docs.sentry.io](https://docs.sentry.io/) |
| Code Highlight | Shiki *(server‑rendered syntax highlighting)*                          | [shiki.style](https://shiki.style/) |

---

## 📂 Project Structure

```
devstash/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts                    # seed system item types
│   └── migrations/
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx         # sidebar + main workspace
│   │   │   ├── page.tsx           # home / recent items
│   │   │   ├── items/
│   │   │   │   ├── page.tsx       # all items list/grid
│   │   │   │   ├── [id]/page.tsx  # item detail / editor
│   │   │   │   └── new/page.tsx   # create item
│   │   │   ├── collections/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/page.tsx
│   │   │   ├── favorites/page.tsx
│   │   │   └── settings/page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── items/route.ts
│   │   │   ├── collections/route.ts
│   │   │   ├── tags/route.ts
│   │   │   ├── ai/route.ts
│   │   │   ├── upload/route.ts
│   │   │   └── webhooks/stripe/route.ts
│   │   ├── layout.tsx             # root layout, fonts, providers
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # shadcn components
│   │   ├── sidebar.tsx
│   │   ├── item-card.tsx
│   │   ├── item-editor.tsx
│   │   ├── search-bar.tsx
│   │   ├── tag-input.tsx
│   │   └── collection-picker.tsx
│   ├── lib/
│   │   ├── prisma.ts              # PrismaClient singleton
│   │   ├── auth.ts                # NextAuth config
│   │   ├── stripe.ts              # Stripe helpers
│   │   ├── r2.ts                  # R2 upload/download
│   │   ├── openai.ts              # OpenAI client
│   │   └── utils.ts               # shared utilities
│   ├── hooks/
│   │   ├── use-items.ts
│   │   ├── use-collections.ts
│   │   └── use-search.ts
│   └── types/
│       └── index.ts
├── .env.local
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── project-overview.md            # ← you are here
```

---

## 🔌 API Architecture

```mermaid
graph TD
    Client["🖥️ Next.js Client<br/>(React 19)"]
    API["⚡ Next.js API Routes<br/>(App Router)"]
    Auth["🔐 NextAuth v5"]
    DB["🐘 Neon PostgreSQL"]
    ORM["◆ Prisma ORM"]
    R2["☁️ Cloudflare R2"]
    AI["🤖 OpenAI API"]
    Stripe["💳 Stripe"]
    Cache["🟥 Redis Cache"]

    Client <-->|"Server Actions<br/>& fetch"| API
    API --> Auth
    API --> ORM
    ORM --> DB
    API -->|"file upload<br/>& download"| R2
    API -->|"auto-tag, summarize<br/>explain code"| AI
    API -->|"checkout<br/>& webhooks"| Stripe
    API -.->|"optional"| Cache
```

---

## 🔐 Auth Flow

```mermaid
flowchart LR
    A["👤 User"] --> B{"Login / Register"}
    B -->|"Email + Password"| C["Credentials Provider"]
    B -->|"Continue with GitHub"| D["GitHub OAuth Provider"]
    C --> E["NextAuth v5"]
    D --> E
    E --> F["JWT Session"]
    F --> G["✅ Dashboard Access"]
    E -->|"new user"| H["Create User +<br/>Seed System Types"]
    H --> F
```

---

## 🧠 AI Feature Flow

```mermaid
flowchart TD
    A["📝 Item Content"] --> B{"User Action"}
    B -->|"Auto-tag"| C["POST /api/ai"]
    B -->|"Summarize"| C
    B -->|"Explain Code"| C
    B -->|"Optimize Prompt"| C
    C --> D["OpenAI gpt-4.1-nano"]
    D --> E{"Response Type"}
    E -->|"tags[]"| F["🏷️ Apply Tags to Item"]
    E -->|"summary"| G["📄 Display Summary"]
    E -->|"explanation"| H["💡 Show Explanation"]
    E -->|"optimized prompt"| I["⚡ Replace Content"]
    F --> J["🔄 UI Update"]
    G --> J
    H --> J
    I --> J
```

---

## 💰 Monetization

### Pricing Tiers

| | Free | Pro |
|---|---|---|
| **Price** | $0 | $8/mo · $72/yr *(25% savings)* |
| **Items** | 50 | Unlimited |
| **Collections** | 3 | Unlimited |
| **Search** | ✅ Full-text | ✅ Full-text |
| **Image uploads** | ✅ | ✅ |
| **File uploads** | ❌ | ✅ |
| **Custom item types** | ❌ | ✅ |
| **AI features** | ❌ | ✅ |
| **Export (JSON/ZIP)** | ❌ | ✅ |

### Billing Integration

```mermaid
sequenceDiagram
    participant U as User
    participant App as DevStash
    participant S as Stripe

    U->>App: Click "Upgrade to Pro"
    App->>S: Create Checkout Session
    S-->>U: Redirect to Stripe Checkout
    U->>S: Complete Payment
    S->>App: Webhook (checkout.session.completed)
    App->>App: Set user.isPro = true
    App-->>U: 🎉 Pro features unlocked

    Note over S,App: Also handles:<br/>invoice.paid<br/>customer.subscription.updated<br/>customer.subscription.deleted
```

---

## 🎨 UI / UX

### Design Principles

- 🌙 **Dark mode first** — light mode as secondary option
- 🎯 **Minimal, developer‑friendly** — reduce visual noise
- 🖋️ **Syntax highlighting** — powered by [Shiki](https://shiki.style/) for code items
- ✨ **Inspired by** — [Notion](https://notion.so), [Linear](https://linear.app), [Raycast](https://raycast.com)

### Layout

```
┌─────────────────────────────────────────────────────────┐
│  DevStash                                    ⌘K Search  │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│ Sidebar  │          Main Workspace                      │
│          │          (Grid / List view)                   │
│ ┌──────┐ │                                              │
│ │ Home │ │  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│ │ All   │ │  │  Item   │ │  Item   │ │  Item   │       │
│ │ Favs  │ │  │  Card   │ │  Card   │ │  Card   │       │
│ │ Recent│ │  └─────────┘ └─────────┘ └─────────┘       │
│ │ ───── │ │                                              │
│ │ Types │ │  ┌─────────┐ ┌─────────┐ ┌─────────┐       │
│ │  <>   │ │  │  Item   │ │  Item   │ │  Item   │       │
│ │  🤖   │ │  │  Card   │ │  Card   │ │  Card   │       │
│ │  📝   │ │  └─────────┘ └─────────┘ └─────────┘       │
│ │ ───── │ │                                              │
│ │Collec.│ │                                              │
│ │  📁   │ │                                              │
│ └──────┘ │                                              │
└──────────┴──────────────────────────────────────────────┘
```

### Responsive Behavior

| Breakpoint | Behavior |
| ---------- | -------- |
| Desktop (≥1024px) | Sidebar visible, grid layout |
| Tablet (768–1023px) | Collapsible sidebar, 2‑column grid |
| Mobile (<768px) | Drawer sidebar, single‑column list |

---

## 🔑 Environment Variables

```bash
# ──────────────────────────────────────────
# Database
# ──────────────────────────────────────────
DATABASE_URL="postgresql://user:pass@host/devstash?sslmode=require"

# ──────────────────────────────────────────
# Auth (NextAuth v5)
# ──────────────────────────────────────────
AUTH_SECRET="generate-with-openssl-rand-base64-32"
AUTH_GITHUB_ID="your-github-oauth-app-id"
AUTH_GITHUB_SECRET="your-github-oauth-app-secret"

# ──────────────────────────────────────────
# File Storage (Cloudflare R2)
# ──────────────────────────────────────────
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET_NAME="devstash"
R2_ACCOUNT_ID=""
R2_PUBLIC_URL=""

# ──────────────────────────────────────────
# AI
# ──────────────────────────────────────────
OPENAI_API_KEY="sk-..."

# ──────────────────────────────────────────
# Payments (Stripe)
# ──────────────────────────────────────────
STRIPE_SECRET_KEY="sk_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_..."
NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID=""
NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID=""

# ──────────────────────────────────────────
# App
# ──────────────────────────────────────────
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 🗂️ Development Workflow

> This project doubles as course content — each feature maps to a lesson.

### Branching Strategy

One branch per lesson so students can follow along and compare:

```bash
git switch -c lesson-01-project-setup
git switch -c lesson-02-database-schema
git switch -c lesson-03-auth
git switch -c lesson-04-items-crud
git switch -c lesson-05-collections
git switch -c lesson-06-search
git switch -c lesson-07-file-uploads
git switch -c lesson-08-ai-features
git switch -c lesson-09-billing
git switch -c lesson-10-deployment
```

### Tooling

| Tool | Purpose |
| ---- | ------- |
| Cursor / VS Code | Primary editor |
| Claude Code / ChatGPT | AI coding assistance |
| Sentry | Runtime monitoring & error tracking |
| GitHub Actions | CI pipeline *(optional)* |
| Vercel | Preview deployments per branch |

---

## 🧭 Roadmap

### Phase 1 — MVP

- [ ] Project setup (Next.js, Tailwind, shadcn, Prisma)
- [ ] Database schema & seed system item types
- [ ] Authentication (email + GitHub)
- [ ] Items CRUD (create, read, update, delete)
- [ ] Collections CRUD
- [ ] Tags (create, assign, filter)
- [ ] Full-text search
- [ ] Favorites & pinned items
- [ ] Recently used
- [ ] Free tier limit enforcement (50 items, 3 collections)
- [ ] Dark mode

### Phase 2 — Pro

- [ ] Stripe billing integration (checkout, portal, webhooks)
- [ ] AI features (auto-tag, summarize, explain, optimize)
- [ ] Custom item types (Pro only)
- [ ] File uploads via Cloudflare R2
- [ ] Export (JSON / ZIP)
- [ ] Upgrade / downgrade flow

### Phase 3 — Future Enhancements

- [ ] Shared / public collections
- [ ] Team & organization plans
- [ ] VS Code extension
- [ ] Browser extension (Chrome)
- [ ] Public REST API + CLI tool
- [ ] Sentry integration for monitoring

---

## 📌 Status

| Milestone | Status |
| --------- | ------ |
| Planning & specifications | ✅ Complete |
| Environment setup | ⬜ Not started |
| UI scaffolding | ⬜ Not started |
| MVP development | ⬜ Not started |

---

<div align="center">

🏗️ **DevStash — Store Smarter. Build Faster.**

</div>
