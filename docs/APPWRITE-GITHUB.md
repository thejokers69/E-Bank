# Connect GitHub to Appwrite (E-Bank)

This repo is a **monorepo**: Angular in `E-Bank-Frontend`, Spring Boot in `E-bank-Backend`, and the AI proxy in `appwrite-functions/ebank-assistant`. Production looks like this:

```mermaid
flowchart LR
  subgraph github [GitHub repo]
    FE[E-Bank-Frontend]
    BE[E-bank-Backend]
    FN[ebank-assistant]
  end
  subgraph appwrite [Appwrite project E-bank]
    Site[Sites: Angular SPA]
    Func[Functions: ebank-assistant]
  end
  subgraph other [Outside Appwrite]
    API[Render: Spring Boot API]
    DB[Railway: MySQL]
  end
  github -->|Git push| Site
  github -->|Git push| Func
  github -->|Git push| API
  Site -->|HTTPS + JWT| API
  Site -->|Functions SDK| Func
  API --> DB
```

| Piece | Host | GitHub on Appwrite? |
| ----- | ---- | ------------------- |
| **Frontend** (Angular) | [Appwrite Sites](https://appwrite.io/docs/products/sites/deploy-from-git) | Yes |
| **AI assistant** (Node function) | [Appwrite Functions](https://appwrite.io/docs/products/functions/deploy-from-git) | Yes |
| **Spring Boot API** | [Render](RENDER-BACKEND.md) (Docker) | No — JVM API is not an Appwrite Site |

The browser talks to **Appwrite** for the static app and function executions, and to **Render** for banking APIs (`/auth/login`, `/customers`, `/assistant/config`, etc.).

---

## 0. Prerequisites

1. Code on GitHub (this repo: `thejokers69/E-Bank` or your fork).
2. [Appwrite Cloud](https://cloud.appwrite.io) project **E-bank** (`6b05ef94002bb701cc77`, region **Frankfurt**).
3. GitHub account with permission to install the **Appwrite** GitHub App.

Official references:

- Sites: [Deploy from Git](https://appwrite.io/docs/products/sites/deploy-from-git)
- Functions: [Deploy from Git](https://appwrite.io/docs/products/functions/deploy-from-git)

---

## 1. Install the Appwrite GitHub app (once)

1. Open [Appwrite Console](https://cloud.appwrite.io) → your organization → **Settings** → **GitHub** (or start **Create site** / **Create function** and connect when prompted).
2. Install the Appwrite GitHub App on GitHub.
3. Choose **Only select repositories** and pick **`E-Bank`** (or allow all repos if you prefer).

After this, **Sites** and **Functions** can connect to the repo without uploading tarballs manually.

---

## 2. Frontend — Appwrite Sites + GitHub

### 2.1 Create or reconnect the site

1. Console → project **E-bank** → **Sites**.
2. **Create site** → **Connect a repository**, or open existing **E-Bank** → **Settings** → **Version control (Git)**.
3. Repository: `thejokers69/E-Bank` (your org/user).
4. **Production branch:** `master` (match `render.yaml`).

### 2.2 Build settings (monorepo subdirectory)

Under **Settings** → **Build settings**:

| Setting | Value |
| ------- | ----- |
| **Root directory** | `E-Bank-Frontend` |
| **Framework** | **Angular** |
| **Rendering** | **Static site** (SPA; client-side routing) |
| **Install command** | `corepack enable && corepack prepare pnpm@12.28.0 --activate && pnpm install` |
| **Build command** | `pnpm run build` |
| **Output directory** | `dist/digital-banking-web/browser` |
| **Fallback file** (SPA) | `index.html` |

Angular 22 in this repo expects **Node ≥ 26.15** (see `E-Bank-Frontend/.node-version`). See [§2.5](#25-node-26-environmentprodts-and-your-live-stack) for where to set this in the console and how it ties to Render/Railway.

### 2.3 Path filters (optional, recommended)

**Settings** → **Version control (Git)** → **Build triggers** → **Path filters**, so backend-only commits do not rebuild the UI:

```txt
E-Bank-Frontend/**
!docs/**
```

Add `E-Bank-Frontend/pnpm-lock.yaml` implicitly via `E-Bank-Frontend/**`.

### 2.4 Git automation

Leave **Deploy on push** on for production. Pushes to `master` build and **activate** the site on `https://e-bank.appwrite.network`.

Skip a deploy: commit message `[skip appwrite]` or `[skip ci]`.

### 2.5 Node 26, `environment.prod.ts`, and your live stack

This section explains the bullets that used to sit under build settings: **what to click**, **what you do not configure on Appwrite Sites**, and **how Appwrite + Render + Railway fit together**. Values below were checked against your connected Appwrite, Render, and Railway accounts (Dec 2026).

#### A. Node 26 on Appwrite Sites (build only)

Angular’s CLI refuses Node older than **22.22.3 / 24.15 / 26.0+**. Your repo pins **26.15.0** in `E-Bank-Frontend/.node-version`.

**In the Console (click path):**

1. Project **E-bank** → **Sites** → **E-Bank** → **Settings**.
2. Open **Build settings** (not “Environment variables”).
3. Find **Build runtime** (sometimes labeled next to framework **Angular** / adapter **Static**).
4. Select **`node-26`** from the dropdown, then **Update**.

**Your site today:** `buildRuntime` is already **`node-26`**, latest deployment **ready**. You do not need to change this unless a build log shows an older Node.

**Optional polish:** set **Install command** to pin pnpm (your Cloud site currently uses `pnpm@latest`; the repo uses **12.28.0**):

```bash
corepack enable && corepack prepare pnpm@12.28.0 --activate && pnpm install
```

**If a build fails on Node:** open **Deployments** → failed deployment → **Build logs**. Look for `The Angular CLI requires a minimum Node.js version`. Fix = **Build runtime `node-26`** (or highest offered).

Appwrite does **not** run Node when users visit the site—only during **install + build**. Runtime for a **static** site is CDN + `index.html` fallback.

#### B. `environment.prod.ts` vs Appwrite Site environment variables

The production SPA **does not** read `backendHost` from Appwrite **Site → Environment variables**. Those vars are for SSR builds or server code on the site. This project is a **static Angular SPA**:

1. `angular.json` **production** uses `fileReplacements`: `environment.ts` → **`environment.prod.ts`**.
2. `pnpm run build` **bakes in** whatever is in `environment.prod.ts`.
3. Appwrite serves the files under `dist/digital-banking-web/browser`.

**File to edit:** `E-Bank-Frontend/src/environments/environment.prod.ts`

| Key | Production value (keep in sync) | Set on Appwrite Site env? |
| ----- | -------------------------------- | --------------------------- |
| `backendHost` | `https://e-bank-backend-psvn.onrender.com` | **No** — edit TS + git push |
| `appwriteEndpoint` | `https://fra.cloud.appwrite.io/v1` | **No** |
| `appwriteProjectId` | `6b05ef94002bb701cc77` | **No** |
| `appwriteProjectName` | `E-bank` | **No** |
| `appwriteAssistantFunctionId` | `ebank-assistant` | **No** |

**When you change a URL:**

1. Edit `environment.prod.ts` locally.
2. Commit and push to **`master`**.
3. Wait for Appwrite Site deploy (path filter `E-Bank-Frontend/**`).
4. Hard-refresh the browser (cached JS may still point at old API).

**When you must not use Site env vars:** calling Render’s API, JWT login, `/assistant/config` — all go to `backendHost` from the compiled bundle, not from Appwrite project settings.

#### C. Three-platform map (what each service owns)

```mermaid
flowchart TB
  subgraph browser [Browser at e-bank.appwrite.network]
    SPA[Angular bundle from environment.prod.ts]
  end
  subgraph appwrite [Appwrite E-bank 6b05ef94002bb701cc77]
    Site[Sites E-Bank 6b05f3b7002fce400a91]
    Fn[Function ebank-assistant]
  end
  subgraph render [Render e-bank-backend]
    API[Spring Boot :10000]
  end
  subgraph railway [Railway courteous-rejoicing]
    MySQL[(MySQL 8.4 TCP proxy)]
  end
  Site -->|hosts static files| SPA
  SPA -->|HTTPS JWT| API
  SPA -->|createExecution| Fn
  API --> MySQL
```

| Platform | Resource (live) | Your action |
| -------- | ----------------- | ----------- |
| **Appwrite Sites** | **E-Bank** `6b05f3b7002fce400a91`, Git `master`, root `E-Bank-Frontend`, `node-26`, scopes **empty** | Build settings + Git; no prod API secrets on Site |
| **Appwrite Functions** | **ebank-assistant**, Git connected, runtime `node-22` | Encrypted vars: `OPENAI_API_KEY`, optional `XAI_API_KEY`, `ASSISTANT_ENABLED_PROVIDERS` |
| **Render** | **e-bank-backend** `srv-dc2v98lg1s2s73ba78ng`, URL `https://e-bank-backend-psvn.onrender.com`, branch `master`, Docker | Env: `SPRING_DATASOURCE_*`, `JWT_SECRET`, `APP_CORS_ORIGINS`, `ASSISTANT_PROVIDERS_ENABLED` |
| **Railway** | Project **courteous-rejoicing**, MySQL TCP `sakura.proxy.rlwy.net:17416` | Copy `MYSQL*` vars into Render; **wake** DB if idle (`sleepApplication`) before testing API |

#### D. Render env vars (backend) — names only

Render service **e-bank-backend** has these keys set (values stay in Render dashboard):

- `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` ← from **Railway** MySQL service variables
- `JWT_SECRET`
- `APP_CORS_ORIGINS` → must be exactly `https://e-bank.appwrite.network` (no trailing slash)
- `ASSISTANT_PROVIDERS_ENABLED` → e.g. `openai,xai`
- `SPRING_JPA_HIBERNATE_DDL_AUTO`, `SPRING_JPA_SHOW_SQL`

**Render Dashboard path:** [e-bank-backend](https://dashboard.render.com/web/srv-dc2v98lg1s2s73ba78ng) → **Environment** → edit → **Save** (triggers redeploy).

**Railway → Render:** Railway project **courteous-rejoicing** → **MySQL** service → **Variables** / **Connect** tab → copy JDBC-style URL and credentials into Render’s `SPRING_DATASOURCE_*`. See [RAILWAY-MYSQL.md](RAILWAY-MYSQL.md).

#### E. Verify end-to-end (copy/paste)

```bash
# 1) Railway MySQL awake — if /health DB fails, redeploy MySQL on Railway first

# 2) Render API
curl -s https://e-bank-backend-psvn.onrender.com/health

# 3) CORS origin matches Site (set in Render, not in environment.prod.ts)
# APP_CORS_ORIGINS=https://e-bank.appwrite.network

# 4) Built bundle uses prod API (after Site deploy)
curl -s https://e-bank.appwrite.network/main-*.js 2>/dev/null | head -c 1 || open https://e-bank.appwrite.network
# In browser DevTools → Network: login should POST to e-bank-backend-psvn.onrender.com
```

**Appwrite Site check:** **Sites** → **E-Bank** → **Deployments** → latest **ready** → **Visit site**.

**Function check:** **Functions** → **ebank-assistant** → **Executions** → test POST with `provider` / `model` (see [APPWRITE-ASSISTANT.md](APPWRITE-ASSISTANT.md)).

#### F. Common mistakes for this section

| Mistake | Symptom | Fix |
| ------- | -------- | --- |
| Set `backendHost` only in Appwrite Site env vars | Still calls old URL | Edit `environment.prod.ts` + push |
| `APP_CORS_ORIGINS` wrong or missing on Render | Browser blocks API | Exact Site origin on Render |
| Node 22 build runtime on Site | Angular CLI error in build log | **Build runtime → node-26** |
| Railway MySQL sleeping | `/health` DOWN or login timeout | Redeploy/wake MySQL on Railway |
| Changed Render URL, not `environment.prod.ts` | SPA hits wrong host | Update `backendHost` in prod env file |

### 2.6 Verify the Site

1. **Deployments** → latest **Ready** → **Visit site** (or `https://e-bank.appwrite.network`).
2. Login → admin pages load; API calls go to Render (check Network tab for `e-bank-backend-psvn.onrender.com`).
3. If CORS fails, set Render `APP_CORS_ORIGINS` to `https://e-bank.appwrite.network` exactly — see [RENDER-BACKEND.md](RENDER-BACKEND.md).

---

## 3. AI function — Appwrite Functions + GitHub

Connect **`ebank-assistant`** to the same monorepo so you can stop manual `tar.gz` uploads.

### 3.1 Connect Git to the existing function

1. Console → **Functions** → **`ebank-assistant`**.
2. **Settings** → **Version control (Git)** → connect `thejokers69/E-Bank`.
3. **Production branch:** `master`.
4. **Root directory:** `appwrite-functions/ebank-assistant`

### 3.2 Runtime and entrypoint

| Setting | Value |
| ------- | ----- |
| **Runtime** | Node.js 18+ (or latest LTS offered) |
| **Entry point** | `src/main.js` |

### 3.3 Path filters (optional)

```txt
appwrite-functions/ebank-assistant/**
E-bank-Backend/src/main/resources/assistant/model-catalog.json
```

After catalog changes in the backend, run `node E-Bank-Frontend/scripts/sync-assistant-catalog.cjs` and commit both files, or the function’s `catalog.json` will drift.

### 3.4 Function variables (encrypted)

| Variable | Purpose |
| -------- | ------- |
| `OPENAI_API_KEY` | OpenAI provider |
| `XAI_API_KEY` | xAI provider (optional) |
| `ASSISTANT_DEFAULT_PROVIDER` | e.g. `openai` |
| `ASSISTANT_ENABLED_PROVIDERS` | e.g. `openai,xai` — align with Spring `ASSISTANT_PROVIDERS_ENABLED` |

**Execute access:** **Any** (guest), as today — the SPA calls `createExecution` without passing the Spring JWT. See [APPWRITE-ASSISTANT.md](APPWRITE-ASSISTANT.md).

### 3.5 Verify the function

**Executions** → **Execute now** with POST body:

```json
{
  "provider": "openai",
  "model": "gpt-4o-mini",
  "messages": [{ "role": "user", "content": "Say hi" }],
  "context": null
}
```

Expect **200** when the matching API key is set.

---

## 4. Backend — GitHub on Render (not Appwrite)

Spring Boot is a **long-running JVM** service with MySQL. Appwrite Sites/Functions are not used for this API in this project.

### 4.1 Connect GitHub to Render

1. [Render Dashboard](https://dashboard.render.com) → **New** → **Web Service**.
2. Connect **`thejokers69/E-Bank`**.
3. **Branch:** `master`
4. **Root directory:** leave empty (repo root).
5. **Environment:** **Docker**
6. **Dockerfile path:** `E-bank-Backend/Dockerfile`
7. **Docker context:** `E-bank-Backend`

Or sync from [`render.yaml`](../render.yaml) via Blueprint.

### 4.2 Env vars Render must have

See [RENDER-BACKEND.md](RENDER-BACKEND.md) and [RAILWAY-MYSQL.md](RAILWAY-MYSQL.md). Minimum:

- `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
- `JWT_SECRET`
- `APP_CORS_ORIGINS=https://e-bank.appwrite.network`
- `ASSISTANT_PROVIDERS_ENABLED=openai,xai` (or `openai` only)

**Health check path:** `/health`

Every push to `master` redeploys the API when auto-deploy is enabled on Render.

---

## 5. End-to-end checklist after wiring Git

| # | Check |
| - | ----- |
| 1 | Push to `master` → Appwrite Site build **passed** |
| 2 | Push to `master` → Function `ebank-assistant` build **passed** (if connected) |
| 3 | Push to `master` → Render deploy **live** |
| 4 | `curl -s https://e-bank-backend-psvn.onrender.com/health` → `{"status":"UP"}` |
| 5 | Open `https://e-bank.appwrite.network` → login works |
| 6 | ChatBot → provider/model load (`GET /assistant/config`) → message returns (keys on function) |

---

## 6. Troubleshooting

### `Invalid scopes param` when selecting a Git repo

When you connect **Version control (Git)** on an **existing** Site, the console updates the site and sends its stored **Build → Scopes** list. If that list contains deprecated or malformed entries, Appwrite rejects the request with:

```txt
Invalid `scopes` param: Value must a valid array … and Value must be one of (project.read, …, vcs.write, …)
```

This E-Bank UI is a **static Angular SPA**: it talks to **Render** for the API and uses the public Appwrite project id in the browser. It does **not** need Site build/scopes for SSR or an ephemeral API key. Scopes should be **empty**.

**Fix A — clear scopes, then connect Git (try first)**

1. Site **E-Bank** → **Settings** → **Build** → **Scopes**.
2. **Uncheck every scope** (leave none selected).
3. Click **Update** and wait for success.
4. **Settings** → **Version control (Git)** → select the repository again.

**Fix B — connect Git when creating the site**

If the site was originally created with a **manual** deployment, creating a **new** site avoids bad stored scopes:

1. **Sites** → **Create site** → **Connect a repository** (do not pick manual upload).
2. Choose `E-Bank`, branch `master`, root `E-Bank-Frontend`, then apply build settings from [§2.2](#22-build-settings-monorepo-subdirectory).
3. Point your domain (`e-bank.appwrite.network`) at the new site when builds pass; retire the old site if needed.

**Fix C — Appwrite CLI** (if the console still fails)

With a project API key that has `sites.read` / `sites.write`:

```bash
appwrite client --endpoint https://fra.cloud.appwrite.io/v1
appwrite client --project-id 6b05ef94002bb701cc77
appwrite client --key YOUR_API_KEY

appwrite sites get --site-id 6b05f3b7002fce400a91
# Then update with scopes cleared and Git fields set; see Appwrite docs for sites update.
```

Report persistent console errors to Appwrite (Discord/support) — linking Git should not require non-empty scopes for a static site.

| Problem | What to do |
| ------- | ---------- |
| **`Invalid scopes param` on Git connect** | Clear all **Build → Scopes** ([§6](#invalid-scopes-param-when-selecting-a-git-repo)); or create site via **Connect repository** |
| Site build fails on Node version | Use Node 26 build runtime; confirm `E-Bank-Frontend/.node-version` |
| Site build fails `pnpm: not found` | Use `corepack enable && corepack prepare pnpm@…` in install command |
| Wrong output (404 on `/admin/...`) | Static + **fallback** `index.html`; output dir `dist/digital-banking-web/browser` |
| UI rebuilds on backend commits | Add Site **path filters** for `E-Bank-Frontend/**` |
| Function deploys on unrelated commits | Add Function **path filters** for `appwrite-functions/ebank-assistant/**` |
| API CORS errors | `APP_CORS_ORIGINS` must match Site origin exactly |
| Frontend calls `localhost:8085` | Fix `environment.prod.ts` `backendHost`; redeploy Site |
| Chat 401 on context/config | User must be logged in (JWT to Render); function errors are separate |

---

## 7. Related docs

- [DEV-LOCAL.md](DEV-LOCAL.md) — local IntelliJ + `pnpm start`
- [RENDER-BACKEND.md](RENDER-BACKEND.md) — Render + CORS + health
- [APPWRITE-ASSISTANT.md](APPWRITE-ASSISTANT.md) — providers, models, keys
