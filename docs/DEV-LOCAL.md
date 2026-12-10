# Local development (dev before production)

Quick reference for running **E-Bank** on your Mac: backend in IntelliJ, frontend in iTerm with **pnpm**.

## What must be running

| Piece | Where | URL |
| ----- | ----- | --- |
| MySQL | Local or cloud | DB `E_BANK`, port 3306 (defaults in `application.properties`) |
| Spring Boot API | IntelliJ or terminal | <http://localhost:8085> |
| Angular SPA | iTerm: `pnpm start` | <http://localhost:4200> |

The frontend calls `http://localhost:8085` from [`environment.ts`](../E-Bank-Frontend/src/environments/environment.ts). ChatBot additionally calls Appwrite function `ebank-assistant` (see [APPWRITE-ASSISTANT.md](APPWRITE-ASSISTANT.md)). To wire **GitHub → Appwrite Sites + Functions** (and Render for the API), see [APPWRITE-GITHUB.md](APPWRITE-GITHUB.md).

---

## 1. Tool versions (this repo)

Aligned with a typical local setup:

| Tool | Expected |
| ---- | -------- |
| Node | **≥ 26.15.0** (`.node-version` → `26.15.0`, `fnm current`) |
| pnpm | **12.28.0** (`packageManager` in `package.json`; `corepack use pnpm@latest`) |
| Angular | 22.3 — needs Node ≥ 22.22.3 (26.x is fine) |

In iTerm:

```bash
cd E-Bank-Frontend
node -v    # v26.15.0
pnpm -v    # 12.28.0
```

pnpm install settings (e.g. `overrides`, `allowBuilds`) belong in **`pnpm-workspace.yaml`**, not the `pnpm` field in `package.json` (pnpm 10+). TypeScript peer widening uses `overrides: { "typescript:peer": "*" }`.

---

## 2. Frontend (iTerm2)

```bash
cd /Users/thejokers69ml/Documents/GitHub/E-Bank/E-Bank-Frontend
pnpm install     # first time or after pull
pnpm start
```

Open **<http://localhost:4200>**.

Other useful commands:

```bash
pnpm build       # production-like build (catches compile errors)
pnpm test        # unit tests (Karma)
```

---

## 3. Backend (IntelliJ)

1. Open the **`E-bank-Backend`** Maven module.
2. Ensure **JDK 21** is the project SDK.
3. Start **`EBankBackendApplication`** (main class).
4. Confirm **<http://localhost:8085/health>** returns OK (and DB connected if MySQL is up).

CLI alternative:

```bash
cd /Users/thejokers69ml/Documents/GitHub/E-Bank/E-bank-Backend
./mvnw spring-boot:run
```

MySQL: create database `E_BANK` or use URL in `application.properties`. Override with env vars `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` if needed.

---

## 4. Dev test checklist (before deploy)

Use demo admin (from seed): **`mohamed`** / **`mohamed123`** (pattern `{username}123` for other seeded users).

| Step | Action | Expected |
| ---- | -------- | ---------- |
| 1 | `GET http://localhost:8085/health` | Healthy JSON |
| 2 | Login at <http://localhost:4200/login> | Redirect to `/admin/home` |
| 3 | Home dashboard | KPIs / charts load |
| 4 | Accounts | Search account, debit/credit/transfer |
| 5 | Customers | List, add, edit, delete |
| 6 | Transactions | First page of history loads |
| 7 | **ChatBot** nav → `/admin/chatbot` | Provider/model selectors; “Context loaded” panel |
| 8 | `GET /assistant/config` (logged in) | JSON lists enabled providers/models |
| 9 | Chat reply | Set Appwrite keys for the provider you chose — `OPENAI_API_KEY` and/or `XAI_API_KEY` ([APPWRITE-ASSISTANT.md](APPWRITE-ASSISTANT.md)) |
| 10 | Reload ChatBot | Provider/model restored from `localStorage` |

If login says “Cannot reach the API”, backend is down or wrong port — not a frontend bug.

---

## 5. Production deploy (after dev passes)

| Target | What to ship |
| ------ | ------------- |
| **Render** | Backend JAR/Docker with `/assistant/context` + `/assistant/config`; `ASSISTANT_PROVIDERS_ENABLED` |
| **Appwrite Sites** | `pnpm build` output; `environment.prod.ts` already points API + `ebank-assistant` |
| **Appwrite Functions** | `OPENAI_API_KEY` / `XAI_API_KEY`, `ASSISTANT_ENABLED_PROVIDERS` on `ebank-assistant` |

Production URLs are documented in the root [README.md](../README.md).

---

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| Angular “minimum Node.js version” | Use Node **≥ 26.15.0** or ≥ 22.22.3: `fnm use 26.15.0` |
| pnpm warns about `package.json` `pnpm` field | Move settings to `pnpm-workspace.yaml` (already done in this repo) |
| `postinstall` shim fails on `classic-lib` | `rm -rf node_modules && pnpm install` (shim clears `classic-lib` before copy) |
| `pnpm: command not found` | `corepack enable` then `corepack prepare pnpm@latest --activate`, or `npm i -g pnpm` |
| CORS errors in browser | Backend `app.cors.origins` is `*` by default locally; fine for dev |
| ChatBot context fails | Backend not running or not logged in (JWT) |
| ChatBot config empty | Set `ASSISTANT_PROVIDERS_ENABLED` on backend (default `openai,xai`) |
| ChatBot message fails | Set the matching key on Appwrite (`OPENAI_API_KEY` or `XAI_API_KEY`) |
| Maven compile errors on JDK 25+ | Use **JDK 21** for this project |
