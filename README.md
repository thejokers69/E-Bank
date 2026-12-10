# E-Bank

Digital banking admin application for managing **customers**, **saving and current accounts**, **debit / credit / transfer** operations, **transaction history**, and a metrics **dashboard** (Chart.js). The repository contains two sibling applications—not a unified package workspace—plus deployment configuration for the API.

**Changelog:** [CHANGELOG.md](CHANGELOG.md) — update **`[Unreleased]`** with every change (see `.cursor/rules/changelog.mdc`).

## Repository layout

```text
E-Bank/
├── E-bank-Backend/     # Spring Boot REST API
├── E-Bank-Frontend/    # Angular SPA (package name: digital-banking-web)
├── appwrite-functions/ # Appwrite Functions (AI assistant proxy)
├── docs/               # Deployment notes (Render, Railway, Appwrite)
├── render.yaml         # Render Blueprint (API only)
└── README.md
```

- Render (API): [docs/RENDER-BACKEND.md](docs/RENDER-BACKEND.md)
- Railway (MySQL): [docs/RAILWAY-MYSQL.md](docs/RAILWAY-MYSQL.md)

## Architecture

```mermaid
flowchart LR
  Browser[Browser]
  Appwrite[Appwrite_Site]
  API[Render_Spring_Boot]
  RailwayMySQL[Railway_MySQL]

  Browser --> Appwrite
  Browser -->|JWT REST| API
  API -->|SPRING_DATASOURCE| RailwayMySQL
  Appwrite -.->|APP_CORS_ORIGINS| API
```

In production, the Angular build is hosted on **Appwrite Sites**; the API runs on **Render**; **MySQL** runs on **Railway**. The SPA calls `environment.backendHost`. Login responds with JSON key **`access-token`**; the frontend interceptor sends `Authorization: Bearer <token>`. Render **`APP_CORS_ORIGINS`** must be the exact Appwrite Site origin.

## Production topology (verified via MCP)

| Layer | Provider | Resource | IDs / URLs |
| ----- | -------- | -------- | ---------- |
| Frontend | Appwrite Sites | Site **E-Bank** | [https://e-bank.appwrite.network](https://e-bank.appwrite.network) — project `6b05ef94002bb701cc77`, site `6b05f3b7002fce400a91`, API `https://fra.cloud.appwrite.io/v1` |
| API | Render | **e-bank-backend** | [https://e-bank-backend-psvn.onrender.com](https://e-bank-backend-psvn.onrender.com) — service `srv-dc2v98lg1s2s73ba78ng`, workspace `Joker69-Studio` (`tea-d4i98igdl3ps73a7actg`) |
| Database | Railway | **MySQL** 8.4 | Project **courteous-rejoicing** `3f118b78-74b3-454e-a895-89356ab550fa`, service `4c0fecdf-60af-4dbf-99f9-d8ae7841b242`, TCP `sakura.proxy.rlwy.net:17416` |

**CORS:** `APP_CORS_ORIGINS=https://e-bank.appwrite.network` on Render (must match the Site origin exactly).

**Build output (Appwrite):** `dist/digital-banking-web/browser` (Angular application builder), not the parent folder alone.

## Tech stack

| Layer | Technologies |
| ----- | ------------ |
| API | Java 21, Spring Boot 3.4, Spring Data JPA, Spring Security OAuth2 Resource Server (JWT), MySQL |
| UI | Angular 22, Bootstrap 5, Chart.js, ngx-pagination, xlsx / jsPDF export, Appwrite SDK |
| API docs | springdoc OpenAPI — Swagger UI at `/swagger-ui/index.html` when the API is running |
| Deploy | API: Docker on Render; UI: Appwrite Sites (`node-22`, `pnpm run build`); DB: Railway MySQL |

## Features

### Backend (`E-bank-Backend`)

- Customer list, search, CRUD
- Saving and current accounts; debit, credit, transfer
- Paged and full operation history
- Dashboard metrics: `GET /dashboard/dataV1`, `GET /dashboard/dataV2`
- AI assistant: `GET /assistant/config` (provider/model catalog), `GET /assistant/context` (read-only ChatBot snapshot)
- Public `GET /health` (health checks); `POST /auth/login` (JWT)
- Demo data via `DataInitializer` — seeded users use password pattern **`{username}123`** (demo only; change for real deployments)

### Frontend (`E-Bank-Frontend`)

- Login and JWT session (localStorage `jwt-token`)
- Admin area (requires **ADMIN** role): dashboard, customers, accounts, new customer, per-customer accounts, transactions, **ChatBot** (`/admin/chatbot`)
- AI assistant: picks provider/model (saved in browser); context from API; LLM via Appwrite `ebank-assistant` — [docs/APPWRITE-ASSISTANT.md](docs/APPWRITE-ASSISTANT.md)
- Non-admin authenticated route: `/home` (dashboard)
- Route guards: `AuthenticationGuard`, `AuthorizationGuard` — see `src/app/app.routes.ts`

## Prerequisites

- **MySQL** (local or cloud). Configure via JDBC URL; local defaults use database `E_BANK` with `createDatabaseIfNotExist` when supported by your URL.
- **JDK 21** and Maven (use `./mvnw` in `E-bank-Backend`)
- **Node.js ≥ 22.22.3** and **pnpm** (in `E-Bank-Frontend`)

## Local development

**Step-by-step (Node version, IntelliJ + iTerm, test checklist):** [docs/DEV-LOCAL.md](docs/DEV-LOCAL.md)

| App | Commands | URL |
| --- | -------- | --- |
| Backend | `cd E-bank-Backend && ./mvnw spring-boot:run` | <http://localhost:8085> |
| Frontend | `cd E-Bank-Frontend && pnpm install && pnpm start` | <http://localhost:4200> |

Ensure `E-Bank-Frontend/src/environments/environment.ts` sets `backendHost: 'http://localhost:8085'`.

**Tests:** `./mvnw test` (backend), `pnpm test` (frontend).

## Configuration

### Backend (environment variables)

Set these locally or in the Render dashboard—do not commit secrets:

| Variable | Purpose |
| -------- | ------- |
| `SPRING_DATASOURCE_URL` | JDBC URL — production uses Railway TCP proxy (see [docs/RAILWAY-MYSQL.md](docs/RAILWAY-MYSQL.md)) |
| `SPRING_DATASOURCE_USERNAME` | Database user (`MYSQLUSER` on Railway) |
| `SPRING_DATASOURCE_PASSWORD` | Database password (`MYSQLPASSWORD` on Railway) |
| `JWT_SECRET` | HS256 signing secret (long random string) |
| `APP_CORS_ORIGINS` | `https://e-bank.appwrite.network` in production |
| `ASSISTANT_PROVIDERS_ENABLED` | Comma list exposed in ChatBot UI, e.g. `openai,xai` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | e.g. `update` for dev/first boot |
| `SPRING_JPA_SHOW_SQL` | `true` / `false` |
| `PORT` | Injected on Render; defaults to **8085** locally |

Defaults and binding are in `E-bank-Backend/src/main/resources/application.properties` (`server.address=0.0.0.0`).

### Frontend (compile-time)

Edit `E-Bank-Frontend/src/environments/environment.ts` (development) and `environment.prod.ts` (production build):

- `backendHost` — `https://e-bank-backend-psvn.onrender.com` in production
- `appwriteEndpoint`, `appwriteProjectId`, `appwriteProjectName` — Appwrite project / Sites

Production builds replace `environment.ts` via Angular `fileReplacements` in `angular.json`.

## Production deployment (summary)

| Piece | Where |
| ----- | ----- |
| Angular SPA | [Appwrite Site E-Bank](https://e-bank.appwrite.network) — output `dist/digital-banking-web/browser`; GitHub → Appwrite: [docs/APPWRITE-GITHUB.md](docs/APPWRITE-GITHUB.md) |
| Spring Boot API | [Render](https://e-bank-backend-psvn.onrender.com) — Dockerfile, set health path `/health` in Dashboard if empty |
| MySQL | [Railway](docs/RAILWAY-MYSQL.md) — project **courteous-rejoicing** |

1. Wake Railway MySQL if idle (`redeploy`); map `SPRING_DATASOURCE_*` on Render from Railway variables.
2. Set `APP_CORS_ORIGINS` to `https://e-bank.appwrite.network` on Render.
3. Keep `environment.prod.ts` `backendHost` aligned with the Render URL; redeploy the Appwrite Site after frontend env changes.
4. Free Render and sleeping Railway services may add **30–60s** cold-start latency.

Guides: [docs/RENDER-BACKEND.md](docs/RENDER-BACKEND.md), [docs/RAILWAY-MYSQL.md](docs/RAILWAY-MYSQL.md).

## API quick reference

Unless noted, endpoints require `Authorization: Bearer <JWT>`.

| Method | Path | Notes |
| ------ | ---- | ----- |
| GET | `/health` | No auth |
| POST | `/auth/login` | Body: `email` or `username`, `password` — returns `access-token` |
| GET | `/customers`, `/customers/search`, `/customers/{id}` | |
| POST | `/customers` | Create customer |
| PUT | `/customers/{customerId}` | Update |
| DELETE | `/customers/{id}` | |
| DELETE | `/bankAccount/{id}` | |
| GET | `/accounts`, `/accounts/{accountId}` | |
| GET | `/accounts/{accountId}/operations`, `/accounts/{accountId}/pageOperations` | |
| GET | `/accounts/history` | |
| POST | `/accounts/debit`, `/accounts/credit`, `/accounts/transfer` | |
| POST | `/accounts/current`, `/accounts/saving` | Open account |
| DELETE | `/accounts/{accountId}` | |
| GET | `/dashboard/dataV1`, `/dashboard/dataV2` | Dashboard charts |
| GET | `/assistant/config` | Enabled AI providers and models for ChatBot (JWT) |
| GET | `/assistant/context` | Read-only snapshot for AI ChatBot (JWT) |

Interactive OpenAPI: run the API and open `/swagger-ui/index.html`.

## Authentication contract

- Login: `POST /auth/login` with JSON credentials; response must include **`access-token`** (frontend expects this exact key).
- JWT claims: `sub` (username), space-separated `scope` (roles such as `ADMIN`).
- Frontend stores the token under `jwt-token` and attaches it to all requests except login.

More conventions: [.github/copilot-instructions.md](.github/copilot-instructions.md).
