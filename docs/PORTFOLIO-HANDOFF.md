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
| **screenshots** | Captured via browser/MCP in **light mode** (see [§ Screenshot capture](#screenshot-capture-browser--mcp-light-mode-required)). Host like PFE (`public/`, `assets`, or `pnpm upload-screenshots`). **Do not** reuse PFE dashboard images. |

---

## Screenshot capture (browser / MCP) — **light mode required**

The portfolio agent **must** capture fresh screenshots using a **browser tool** (Cursor **cursor-ide-browser** or **user-playwright** MCP), not placeholders or unrelated projects.

### Light mode (E-Bank demo)

E-Bank persists theme in `localStorage` key **`eb-theme-mode`** (`light` | `dark` | `system`). For portfolio assets, **always use light**.

**Before screenshots** (pick one):

1. **localStorage (recommended)** — after first navigation to `https://e-bank.appwrite.network`, run in the page:

   ```js
   localStorage.setItem('eb-theme-mode', 'light');
   document.documentElement.setAttribute('data-bs-theme', 'light');
   location.reload();
   ```

2. **UI** — on login or admin navbar, use the theme control and select **Light** (sun icon / “Light” segment on `app-theme-toggle`).

Verify: page background is light, `document.documentElement.getAttribute('data-bs-theme') === 'light'`.

### Light mode (portfolio site — before/after)

On `https://www.mohamedlakssirt.tech`, switch to **light** via the site theme toggle (next-themes) before capturing the projects grid for comparison.

### Suggested MCP workflow

1. `browser_navigate` → `https://e-bank.appwrite.network/login`
2. Apply light mode (script above or toggle)
3. Log in with a **demo admin** credential (seed pattern `{username}123` from repo `DataInitializer` — use a non-secret demo user only; do not publish passwords on the portfolio)
4. `browser_take_screenshot` (full page or viewport) for each target view
5. Save PNG/WebP locally (staging), then **upload to Appwrite Storage** (see [§ Upload to bucket `e-bank`](#upload-to-appwrite-storage-bucket-e-bank)).
6. Wire the resulting **public view URLs** into `PortfolioProject.thumbnail` / case-study `screenshots[]` (and/or `scripts/screenshots.manifest.json` with `remoteUrl` if you use `pnpm upload-screenshots` only for portfolio-media — prefer **`e-bank` bucket** below for E-Bank shots).

### Minimum shots (light mode)

| # | Route / view | Filename hint |
| - | ------------ | ------------- |
| 1 | `/login` | `e-bank-login-light.png` |
| 2 | `/admin/home` (dashboard + charts) | `e-bank-dashboard-light.png` |
| 3 | `/admin/chatbot` (provider + model visible) | `e-bank-chatbot-light.png` |
| 4 | `/admin/accounts` or customers | `e-bank-accounts-light.png` |

Optional: crop to ~16:9 or match PFE thumbnail aspect (`ProjectCard` uses wide images).

### Do not

- Ship dark-mode screenshots for E-Bank portfolio cards (unless you add a paired dark gallery on purpose).
- Reuse PFE or chatbot-repo images for E-Bank.

---

## Upload to Appwrite Storage (bucket **`e-bank`**)

After capturing **light-mode** screenshots, upload them to the **E-Bank** Appwrite project Storage bucket named **`e-bank`** (not the portfolio `my-portfolio-media` bucket unless you intentionally duplicate).

| Resource | Value |
| -------- | ----- |
| Appwrite project | **E-bank** |
| Project ID | `6b05ef94002bb701cc77` |
| Endpoint | `https://fra.cloud.appwrite.io/v1` |
| Storage bucket **name** | **`e-bank`** |
| Bucket ID | `6b0607c1000a0538d946` |

### Console (manual)

1. [Appwrite Console](https://cloud.appwrite.io) → project **E-bank** → **Storage** → bucket **`e-bank`**.
2. **Upload file** (PNG/WebP). Optional folder: `portfolio/` or `screenshots/`.
3. Ensure files are **readable for guests** if the portfolio site hotlinks them: bucket or file permission **`read` for `Any`** (same pattern as portfolio `portfolio-assets` — see `my-portfolio/docs/setup/portfolio-screenshots.md`).
4. Copy the file’s **View** URL for use in portfolio data.

### Appwrite MCP (agent)

Use **`user-appwrite`** (or **plugin-appwrite**) with **`project_id`: `6b05ef94002bb701cc77`**:

- `storage_create_file` → `bucket_id`: `6b0607c1000a0538d946`, `file` from local path or URL, optional `folder`: `portfolio`
- API key needs **`files.write`** (and read) on that project

**Public view URL** (for `thumbnail`, `screenshots[].src`, or manifest `remoteUrl`):

```text
https://fra.cloud.appwrite.io/v1/storage/buckets/6b0607c1000a0538d946/files/{FILE_ID}/view?project=6b05ef94002bb701cc77
```

Replace `{FILE_ID}` with the ID returned after upload.

### Portfolio site (`my-portfolio`)

- Prefer **`src`** / **`remoteUrl`** pointing at the **`e-bank`** bucket URLs above in `projects.en.ts`, `assets.ts`, or `scripts/screenshots.manifest.json` (`projectSlug`: `e-bank` or `ebank`).
- `next.config.ts` already allows Appwrite Storage host paths; if images fail to load, confirm **`fra.cloud.appwrite.io`** is in `images.remotePatterns` and bucket/file **read** for guests.
- The portfolio script `pnpm upload-screenshots` defaults to project **`my-portfolio-media`** / bucket **`portfolio-assets`**. For E-Bank marketing shots, **either** upload directly to bucket **`e-bank`** (recommended) **or** set env to the E-Bank project + `APPWRITE_ASSETS_BUCKET_ID=6b0607c1000a0538d946` only if you deliberately centralize files there.

---

## Verified URLs & ids (for links section)

| Resource | URL / id |
| -------- | -------- |
| Live demo (login) | <https://e-bank.appwrite.network/login> |
| GitHub | <https://github.com/thejokers69/E-Bank> |
| API (health) | <https://e-bank-backend-psvn.onrender.com/health> |
| Appwrite project | E-bank `6b05ef94002bb701cc77` (region Frankfurt) |
| Storage bucket (screenshots) | **`e-bank`** → `6b0607c1000a0538d946` |
| Docs in repo | `docs/APPWRITE-GITHUB.md`, `docs/APPWRITE-ASSISTANT.md`, `docs/DEV-LOCAL.md` |

---

## Agent checklist (`my-portfolio`)

- [ ] Update `projects.en.ts` (and fr/ar) with Option A or B.
- [ ] Update `shared.ts` if chatbot URL is removed or merged.
- [ ] Sync portfolio `README.md` badges/story with E-Bank (drop obsolete Vercel chatbot demo if dead).
- [ ] Capture **light-mode** screenshots via **browser/MCP**; **upload to Appwrite Storage bucket `e-bank`**; wire public URLs into portfolio data.
- [ ] Run portfolio lint/build (`pnpm` in `my-portfolio`).
- [ ] Optionally add `/projects/e-bank` case study using PFE layout.
- [ ] Do **not** invent metrics (accuracy %, latency %) without sources.

---

## What to attach when opening the portfolio agent chat

1. This file: `E-Bank/docs/PORTFOLIO-HANDOFF.md` (or paste sections below).
2. Link: `https://github.com/thejokers69/E-Bank` + `CHANGELOG.md` `[2026-12-10]`.
3. Optional: light-mode screenshot of current projects page (browser/MCP) for before/after.
4. Instruction: *“Merge chatbot into E-Bank card; follow PORTFOLIO-HANDOFF; capture light-mode demo screenshots with browser MCP; update en/fr/ar.”*

**Workspace:** `cd /Users/thejokers69ml/Project-Of-PortFolio/my-portfolio` (Node 24.11.1 per your shell).

---

## Short prompt for the other Cursor agent

```text
Workspace: /Users/thejokers69ml/Project-Of-PortFolio/my-portfolio

Read: E-Bank/docs/PORTFOLIO-HANDOFF.md (or my-portfolio/docs/E-Bank/PORTFOLIO-HANDOFF.md if copied).

Content:
- Single card: E-Bank — Banking management & AI assistant
- github: https://github.com/thejokers69/E-Bank
- demo: https://e-bank.appwrite.network/login
- Merge or relabel the old “AI-Powered Banking Chatbot” card (TensorFlow/RAG) unless kept as legacy with its own repo link
- Edit projects.en.ts, projects.fr.ts, projects.ar.ts, shared.ts; follow project_rules.mdc and changelog rule in portfolio repo

Screenshots (required, light mode only):
- Use browser MCP: cursor-ide-browser and/or user-playwright (navigate, snapshot, screenshot).
- E-Bank: set localStorage eb-theme-mode=light and data-bs-theme=light, then reload; or use navbar theme → Light.
- Capture at least: login, admin dashboard, /admin/chatbot (provider/model), accounts or customers — all in light mode.
- Upload screenshots to Appwrite project E-bank, Storage bucket named e-bank (ID 6b0607c1000a0538d946, endpoint https://fra.cloud.appwrite.io/v1) via Console or Appwrite MCP storage_create_file; use guest read on files if portfolio hotlinks them.
- Public URL pattern: .../storage/buckets/6b0607c1000a0538d946/files/{FILE_ID}/view?project=6b05ef94002bb701cc77
- Reference those URLs in projects.en.ts / assets.ts / screenshots.manifest.json (projectSlug e-bank). Staging copies under my-portfolio/public/ are optional.
- Portfolio before/after on mohamedlakssirt.tech/en/projects: use site light theme before screenshot.

Do not use dark-mode E-Bank shots or reuse PFE images.
```
