# VAMP — Vue + API Monorepo Project

**VAMP** is a starter monorepo template built with **Vue 3**, **TypeScript**, **Vite**, **Fastify**, **SQLite**, and **NPM workspaces**. It shares JSON schemas (via TypeBox) between the frontend and backend, supports hot-module replacement (HMR) during local development, and can compile the Vue app so Fastify serves both the API and the production frontend from a single Node process.

---

## Project Structure

```text
vamp/
├── .editorconfig
├── .env.example
├── .gitignore
├── .prettierignore
├── .prettierrc.json
├── package.json
├── README.md
├── tsconfig.base.json
├── .vscode/
│   └── settings.json
└── packages/
    ├── schemas/                 # Shared TypeBox JSON schemas & TypeScript types
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/
    │       └── index.ts
    ├── backend/                 # Fastify API + SQLite persistence + prod static hosting
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── data/                # Local SQLite database files (gitignored)
    │   └── src/
    │       ├── db.ts
    │       └── server.ts
    └── frontend/                # Vue 3 + TypeScript + Vite SPA
        ├── package.json
        ├── tsconfig.json
        ├── vite.config.ts
        ├── index.html
        └── src/
            ├── main.ts
            ├── App.vue
            ├── stores/
            │   └── counter.ts
            └── views/
                └── CounterView.vue
```

## Setup & Installation
### Prerequisites
  * Node.js (LTS recommended, with native TypeScript or tsx support)
  * NPM (with workspaces support)
  * Build tools if compiling native SQLite modules (better-sqlite3) from source on your platform

### Install Dependencies
Always run npm commands from the repository root so NPM workspaces link @vamp/schemas properly:

Bash
```
npm install
```
Optionally copy .env.example to .env if you want to customize PORT, HOST, or DB_PATH:

Bash
```
cp .env.example .env
```
Verify that workspace packages are linked:

Bash
```
npm ls @vamp/schemas --workspaces
```

## Running the App
### Development Mode (Vite HMR + Fastify API + Schema Watch)
Run all workspaces concurrently from the root:

Bash
```
npm run dev
```
  * Builds @vamp/schemas first and watches schema changes (tsc -b --watch).
  * Starts the Fastify backend in watch mode (http://127.0.0.1:3000).
  * Starts the Vite dev server for Vue (http://localhost:5173) with /api requests proxied to Fastify.

### Production Build & Serve
Compile all workspaces (schemas, frontend, and backend) and start Fastify in production mode:

Bash
```
npm run build
npm start
```
When NODE_ENV=production and packages/frontend/dist exists, Fastify serves the compiled Vue bundle and falls back to index.html for non-/api client routes.

### Typechecking & Formatting
Bash
```
npm run typecheck
npm run format
npm run format:check
```

## How It Works
Shared Schemas (@vamp/schemas): Schemas are authored once using typebox in packages/schemas/src/index.ts and compiled to dist/. Both @vamp/backend and @vamp/frontend import them for consistent payload shapes and TypeScript types (CounterPayload, CounterResponse).

Backend & SQLite (@vamp/backend): Fastify uses @fastify/type-provider-typebox to validate incoming request bodies and serialize responses on /api/count (GET and POST). better-sqlite3 stores the counter value in a local SQLite database so state persists across server restarts.

Frontend & Dev Proxy (@vamp/frontend): Vue components and Pinia stores call /api/count using relative paths. In development, Vite proxies /api to Fastify (http://127.0.0.1:3000) to avoid CORS issues while preserving HMR. In production, npm run build outputs static assets to packages/frontend/dist, which Fastify serves directly via @fastify/static.