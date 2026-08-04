# Company Manager Frontend

Next.js 15 frontend for the Fancom Company Manager platform. **Standalone repository** — no backend/Python code lives here.

## Contract with API

This app is a pure client of the backend API repo (`company-manager-api`):

| Concern | This repo | Backend repo |
|---------|-----------|--------------|
| Pages & components | Yes | — |
| Business logic / DB | — | `company-manager-api` |
| API calls | `src/lib/api.ts` | FastAPI routes |
| Permissions UI | `src/lib/permissions.ts` | `modules/rbac/permissions.py` |

Communication is **HTTP + WebSocket only**. Never import backend code. Keep permission strings in sync manually when adding new API permissions.

## Quick start

```bash
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL points at a running API (default http://localhost:8000)

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Start the API separately from the `company-manager-api` repo (or point `NEXT_PUBLIC_API_URL` at a deployed API).

## Docker (dev)

```bash
docker compose -f infra/docker-compose.yml up
```

## Structure

```
company-manager-frontend/
├── src/app/           # Next.js App Router pages
├── src/components/    # UI components
├── src/contexts/      # Auth context
├── src/hooks/         # WebSocket, etc.
├── src/lib/           # API client, permissions mirror
└── infra/             # Dockerfile (production build)
```

## Environment

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL (required) |

Production build bakes in `NEXT_PUBLIC_API_URL` at build time.
