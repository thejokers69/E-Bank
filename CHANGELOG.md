# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Write new entries under **[Unreleased]** as work lands. When you cut a release, move **Unreleased** into a dated or versioned section and open a new empty **Unreleased**.

## [Unreleased]

### Added

- Project **`CHANGELOG.md`** (Keep a Changelog format) and Cursor rule **`.cursor/rules/changelog.mdc`** requiring updates on every repo change.
- **`docs/PORTFOLIO-HANDOFF.md`**: agent handoff for `my-portfolio` (E-Bank vs legacy chatbot card), browser/MCP **light-mode** screenshot workflow, and portfolio agent prompt.

### Changed

- **README.md**: link to the changelog and the changelog rule.
- **`docs/PORTFOLIO-HANDOFF.md`**: upload light-mode screenshots to Appwrite Storage bucket **`e-bank`** (`6b0607c1000a0538d946`).

## [2026-12-10]

### Added

- AI assistant **provider and model selection** (OpenAI + xAI): versioned model catalog, `GET /assistant/config`, Appwrite function router with catalog validation, frontend provider/model selectors with `localStorage` preferences.
- **`docs/APPWRITE-GITHUB.md`**: GitHub integration for Appwrite Sites and Functions, Render backend, and Railway MySQL; Node 26 build settings, `environment.prod.ts` wiring, live-stack verification, and troubleshooting (including invalid Site `scopes` on Git connect).
- **`E-Bank-Frontend/scripts/sync-assistant-catalog.cjs`**: sync backend `model-catalog.json` to the Appwrite function `catalog.json`.
- ChatBot UI and routing (`/admin/chatbot`), assistant context/config services, and Appwrite `ebank-assistant` function proxy.
- Assistant DTOs and services: `AssistantContextService`, `AssistantConfigService`, `AssistantRestController` endpoints.

### Changed

- Appwrite Site build guidance: **Node 26**, static Angular SPA, pnpm install/build, output `dist/digital-banking-web/browser`.
- Production frontend config documented and aligned in `environment.prod.ts` (Render API URL, Appwrite project, function id).
- Backend `assistant.providers.enabled` / `ASSISTANT_PROVIDERS_ENABLED` for which providers appear in the ChatBot UI.
- README, `DEV-LOCAL.md`, and `APPWRITE-ASSISTANT.md` updated for assistant, providers, and deployment topology.

### Fixed

- Site Git connection failures from invalid **Build → Scopes** (static SPA should use empty scopes).
