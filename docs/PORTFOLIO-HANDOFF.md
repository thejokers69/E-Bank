# Portfolio update handoff — E-Bank (for `my-portfolio` agent)

**Purpose:** Give the Cursor agent in `/Users/thejokers69ml/Project-Of-PortFolio/my-portfolio` enough accurate context to refresh [Projects](https://www.mohamedlakssirt.tech/en/projects) (and optionally add a case-study page like [PFE](https://www.mohamedlakssirt.tech/en/pfe)).

**Source of truth (code):** `https://github.com/thejokers69/E-Bank` — not `E-bank-Chatbot` / old RAG demo repos.

---

## Is the live portfolio text enough?

**No.** The screenshot / current `projects.en.ts` content is **partially correct** for E-Bank but **misleading overall**:

| Issue | Current portfolio | Reality (E-Bank repo, Dec 2026) |
| ----- | ------------------- | -------------------------------- |
| **Two cards** | “AI-Powered Banking Chatbot” + “E-Bank” | ChatBot is **inside** E-Bank (`/admin/chatbot`), not a separate Spring MVC + TensorFlow RAG app |
| **Chatbot repo** | `github.com/thejokers69/E-bank-Chatbot` | Assistant lives in **E-Bank** + Appwrite Function `ebank-assistant` |
| **Chatbot tech** | Java, Spring MVC, TensorFlow, RAG, 92% accuracy | Angular UI + Spring **read-only context** + **Appwrite Function** → OpenAI / xAI (no TensorFlow/RAG in this repo) |
| **Timeline** | 2023-03–2023-05 / 2023-06–2023-08 | Project **evolved**; major assistant + cloud wiring in **2025–2026** (use an honest range, e.g. 2023–2026 or “ongoing”) |
| **Deploy** | Appwrite + Render + MySQL (generic) | **Appwrite Sites** + **Render** API + **Railway MySQL**; GitHub CI on all three; docs in `docs/` |
| **Missing highlights** | — | AI provider/model picker, `GET /assistant/config`, JWT assistant context, multi-provider LLM proxy |

Use this document + `README.md` + `CHANGELOG.md` in E-Bank for the portfolio rewrite.

---

## Where to edit in `my-portfolio`

| File | Action |
| ---- | ------ |
| `src/features/portfolio/data/locales/shared.ts` | Keep `BANKING_SYSTEM_GITHUB_URL`, `BANKING_SYSTEM_DEMO_URL`; **deprecate or repoint** `BANKING_CHATBOT_GITHUB_URL` |
| `src/features/portfolio/data/locales/projects.en.ts` | Update **E-Bank** entry; **merge or remove** separate chatbot card |
| `projects.fr.ts`, `projects.ar.ts` | Mirror EN changes |
| `README.md` (portfolio) | Align E-Bank / chatbot sections with single story |
| Optional | New route `/en/projects/e-bank` + data file (PFE-style) if you want a long case study |

**Schema reference:** `PortfolioProject` in `src/features/portfolio/types` — fields used today: `title`, `description`, `tech`, `highlights`, `takeaway`, `metrics`, `timeline`, `status`, `githubUrl`, `demoUrl`, `category`.

**PFE pattern (deeper page):** `src/features/portfolio/data/locales/pfe.en.ts` — `context`, `problem`, `summary`, `features`, `deliverables`, `stack`, `metrics[]`, `screenshots`, `links`, `timeline`.

---

## Recommended portfolio strategy

1. **Preferred:** **One project card** — “E-Bank — Banking management & AI assistant” — single GitHub + demo links.
2. **Retire or archive** the standalone “AI-Powered Banking Chatbot” card **unless** you still want to showcase the **old** `E-bank-Chatbot` repo as a separate historical project (label it clearly as legacy / different stack).
3. **Do not claim** RAG, TensorFlow, or 92% accuracy for E-Bank unless you have measured data and code in **this** repo.

---

## Copy-paste content — Projects grid (`projects.en.ts`)

### Option A — Single merged card (recommended)

```ts
{
  title: 'E-Bank — Banking management & AI assistant',
  href: '#', // or '/projects/e-bank' if you add a case-study route
  githubUrl: 'https://github.com/thejokers69/E-Bank',
  demoUrl: 'https://e-bank.appwrite.network/login',
  description:
    'Full-stack banking admin platform: Angular 22 SPA on Appwrite Sites, JWT-protected Spring Boot API on Render, MySQL on Railway. Covers customers, accounts, transfers, transaction history, dashboard analytics, and an in-app AI assistant with selectable OpenAI/xAI models (server-side keys via Appwrite Functions).',
  tech: [
    'Angular 22',
    'TypeScript',
    'Spring Boot 3',
    'Java 21',
    'Spring Security',
    'JWT',
    'JPA / MySQL',
    'Chart.js',
    'Appwrite Sites',
    'Appwrite Functions',
    'OpenAI',
    'xAI',
    'Render',
    'Railway',
    'Docker',
    'pnpm',
  ],
  metrics: {
    deployment: 'Appwrite + Render + Railway (Git-connected)',
    architecture: 'SPA + REST API + serverless LLM proxy',
  },
  takeaway:
    'Shipped a production-style split deployment (static frontend, containerized API, managed DB) with secure assistant integration and no API keys in the browser.',
  highlights: [
    'Admin JWT auth (Spring Security) and role-guarded Angular routes',
    'Customer and account CRUD; debit, credit, and transfers',
    'Paginated transaction history with CSV, Excel, and PDF export',
    'Dashboard KPIs and Chart.js visualizations',
    'AI ChatBot: read-only bank context from API + LLM via Appwrite Function',
    'Provider/model catalog (OpenAI + xAI) and per-device preferences',
    'Git deploy: Appwrite Site (Node 26 build), Render Docker API, documented in repo',
  ],
  status: 'completed', // or 'in-progress' if you still iterate publicly
  timeline: { start: '2023-03', end: '2026-12' }, // adjust to your truth; end = last major release
  category: 'personal',
},
```

### Option B — Keep two cards (only if both repos stay public)

- **Card 1:** E-Bank — use Option A (remove chatbot duplicate highlights).
- **Card 2:** Legacy “E-bank Chatbot (RAG)” — **rename**, link **only** to `E-bank-Chatbot` repo, **do not** imply it powers the live E-Bank demo.

**Remove** from E-Bank card: TensorFlow, RAG, Spring MVC chatbot, fake accuracy %.

---

## Optional — PFE-style case study (`pfe.en.ts` shape)

If Mohamed wants a **dedicated page** (like `/en/pfe`), create `e-bank.en.ts` with:

| Section | Suggested content |
| ------- | ----------------- |
| **context** | Personal / learning project: digital banking **admin** for training and demo (not a licensed bank). |
| **problem** | Admins need one place to manage customers/accounts and get **guided help** without exposing secrets or mutating data via chat. |
| **summary** | Monorepo: Angular admin + Spring Boot API + Railway MySQL; static hosting on Appwrite; assistant proxied by Appwrite Functions. |
| **features** | (Bullets from README “Features” + assistant bullets.) |
| **deliverables** | JWT API, OpenAPI/Swagger, Docker on Render, Site Git integration, `docs/APPWRITE-GITHUB.md`, model catalog, CHANGELOG. |
| **stack.frontend** | Angular 22, Bootstrap, Chart.js, Appwrite SDK |
| **stack.backend** | Java 21, Spring Boot 3.4, JPA, MySQL |
| **stack.data** | Railway MySQL 8.4 |
| **stack.devops** | Appwrite Sites (node-26), Render, GitHub, Docker |
| **links** | github: E-Bank, demo: `https://e-bank.appwrite.network/login`, api: `https://e-bank-backend-psvn.onrender.com/health` (mention health only; no login in portfolio text) |
| **screenshots** | Add new captures: login, dashboard, **ChatBot with provider/model**, accounts — host like PFE (`assets` or Supabase). **Do not** reuse PFE dashboard image for E-Bank. |

---

## Verified URLs & ids (for links section)

| Resource | URL / id |
| -------- | -------- |
| Live demo (login) | <https://e-bank.appwrite.network/login> |
| GitHub | <https://github.com/thejokers69/E-Bank> |
| API (health) | <https://e-bank-backend-psvn.onrender.com/health> |
| Appwrite project | E-bank `6b05ef94002bb701cc77` (region Frankfurt) |
| Docs in repo | `docs/APPWRITE-GITHUB.md`, `docs/APPWRITE-ASSISTANT.md`, `docs/DEV-LOCAL.md` |

---

## Agent checklist (`my-portfolio`)

- [ ] Update `projects.en.ts` (and fr/ar) with Option A or B.
- [ ] Update `shared.ts` if chatbot URL is removed or merged.
- [ ] Sync portfolio `README.md` badges/story with E-Bank (drop obsolete Vercel chatbot demo if dead).
- [ ] Add **screenshots** for E-Bank (current cards may show wrong or generic thumbnails).
- [ ] Run portfolio lint/build (`pnpm` in `my-portfolio`).
- [ ] Optionally add `/projects/e-bank` case study using PFE layout.
- [ ] Do **not** invent metrics (accuracy %, latency %) without sources.

---

## What to attach when opening the portfolio agent chat

1. This file: `E-Bank/docs/PORTFOLIO-HANDOFF.md` (or paste sections below).
2. Link: `https://github.com/thejokers69/E-Bank` + `CHANGELOG.md` `[2026-12-10]`.
3. Screenshot of current projects page (for before/after).
4. Instruction: *“Merge chatbot into E-Bank card; follow PORTFOLIO-HANDOFF; update en/fr/ar.”*

**Workspace:** `cd /Users/thejokers69ml/Project-Of-PortFolio/my-portfolio` (Node 24.11.1 per your shell).

---

## Short prompt for the other Cursor agent

```text
Update portfolio project data for E-Bank using E-Bank/docs/PORTFOLIO-HANDOFF.md.
- Single card: E-Bank — Banking management & AI assistant
- github: thejokers69/E-Bank, demo: https://e-bank.appwrite.network/login
- Remove or relabel the old AI-Powered Banking Chatbot card (TensorFlow/RAG) unless kept as legacy with correct repo link
- Edit projects.en.ts, projects.fr.ts, projects.ar.ts, shared.ts; follow project_rules.mdc and changelog rule in portfolio repo
```
