# E-Bank AI assistant (Appwrite Function)

This feature replaces the old **ChatBot** navbar stub (git history never included a chat component; commit `f9a6569` only removed the dead link). The SPA loads provider/model options from Spring Boot, persists choice in `localStorage`, fetches read-only context, then calls an Appwrite Function that routes to **OpenAI** or **xAI** so **API keys stay off the browser**.

## Architecture

1. Angular `GET /assistant/config` (JWT) — enabled providers and models from [`model-catalog.json`](../E-bank-Backend/src/main/resources/assistant/model-catalog.json), filtered by `assistant.providers.enabled` / `ASSISTANT_PROVIDERS_ENABLED`.
2. Angular `GET /assistant/context` (JWT) — read-only snapshot from [`AssistantRestController`](../E-bank-Backend/src/main/java/com/dev/ebankbackend/web/AssistantRestController.java).
3. Angular `Functions.createExecution` → [`appwrite-functions/ebank-assistant`](../appwrite-functions/ebank-assistant/src/main.js) with `provider`, `model`, `messages`, and `context`.
4. Function validates `provider` + `model` against [`catalog.json`](../appwrite-functions/ebank-assistant/src/catalog.json) and calls the matching OpenAI-compatible API.

## Model catalog

- **Source of truth:** `E-bank-Backend/src/main/resources/assistant/model-catalog.json`
- **Function copy:** `appwrite-functions/ebank-assistant/src/catalog.json` — keep in sync after edits.

Sync from the frontend package:

```bash
node E-Bank-Frontend/scripts/sync-assistant-catalog.cjs
```

## Deploy the function

**Project:** `E-bank` — ID `6b05ef94002bb701cc77` (see frontend `environment.ts`).

1. In [Appwrite Console](https://cloud.appwrite.io) → your project → **Functions** → create or update **`ebank-assistant`**.
   - Runtime: Node.js 18+
2. Upload source `appwrite-functions/ebank-assistant` (entrypoint `src/main.js`). Manual uploads must be a **gzip tar** (`tar -czf code.tar.gz -C appwrite-functions/ebank-assistant .`), not a zip.
3. **Settings → Variables** (encrypt secrets):

| Variable | Required | Description |
| ---------- | ---------- | ------------- |
| `OPENAI_API_KEY` | For OpenAI | OpenAI API key |
| `XAI_API_KEY` | For xAI | xAI API key ([console.x.ai](https://console.x.ai)) |
| `OPENAI_MODEL` | No | Legacy default model when `model` omitted for OpenAI only |
| `OPENAI_BASE_URL` | No | Default `https://api.openai.com/v1` |
| `XAI_BASE_URL` | No | Default `https://api.x.ai/v1` |
| `ASSISTANT_DEFAULT_PROVIDER` | No | Default `openai` when `provider` omitted |
| `ASSISTANT_ENABLED_PROVIDERS` | No | Comma list, e.g. `openai,xai` — should match Spring `ASSISTANT_PROVIDERS_ENABLED` |

1. **Execute access:** allow **Any** (guest) for v1. The function does not receive the Spring JWT; rate-limit in Appwrite if needed.
2. Copy the **Function ID** into `appwriteAssistantFunctionId` in `environment.ts` and `environment.prod.ts`.

Function ID (Appwrite): **`ebank-assistant`**.

## Request / response

**POST** body (JSON string passed to `createExecution`):

```json
{
  "provider": "openai",
  "model": "gpt-4o-mini",
  "messages": [{ "role": "user", "content": "How do I transfer between accounts?" }],
  "context": { "totalCustomers": 3, "totalAccounts": 5, "latestAccounts": [] }
}
```

`provider` and `model` are optional; the function falls back to `ASSISTANT_DEFAULT_PROVIDER` and the catalog default model (or `OPENAI_MODEL` for OpenAI). Unknown provider/model pairs return **400**.

**Success:** `{ "reply": "...", "provider": "openai", "model": "gpt-4o-mini" }`  
**Error:** `{ "error": "..." }` with HTTP-style status on the execution.

## Rotating secrets

Update `OPENAI_API_KEY` / `XAI_API_KEY` in function variables and redeploy. No frontend rebuild required unless the function ID changes.

## Backend deploy

Ship Spring Boot with `/assistant/context` and `/assistant/config` under the same JWT rules as `/dashboard/*`.

Set on Render (or local `.env`):

- `ASSISTANT_PROVIDERS_ENABLED=openai` — OpenAI only
- `ASSISTANT_PROVIDERS_ENABLED=openai,xai` — both when Appwrite has both keys configured
