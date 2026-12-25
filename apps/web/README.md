# DojoManager web

From the repository root, run `pnpm dev` to start Vite and NestJS together. The Students screen uses the API, which requires a configured PostgreSQL database with the project migrations applied.

Run `pnpm dev:web` to start only Vite when NestJS is already running. For the proxy and frontend conventions, see [AGENTS.md](../../AGENTS.md#frontend-conventions).

Use `pnpm --filter web build` and `pnpm --filter web lint` to check the frontend.
