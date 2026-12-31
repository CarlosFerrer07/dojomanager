# Project guidelines

- Stack: React, React Router, Vite, TypeScript, NestJS, PostgreSQL, Drizzle, and pnpm workspaces.
- Learn the technologies and build a portfolio project.
- Avoid overengineering.
- Work incrementally, one task at a time.
- Explain technical decisions.
- Request approval before adding dependencies.
- Write code and documentation in English.
- Communicate with the user in Spanish.
- Use `INTEGER GENERATED ALWAYS AS IDENTITY` for auto-incrementing primary keys in all database tables. Do not use UUID or SERIAL primary keys.
- Generate all Drizzle migrations with `--name` and a descriptive English name in snake_case, for example `pnpm --filter api db:generate --name=create_students`.
- Follow a layered architecture within a modular monolith, keeping implementation simple.
- Archive inactive students with a known deactivation date after more than twelve calendar months in UTC. The daily job runs at 03:00 UTC when `STUDENTS_CLEANUP_ENABLED=true`. Keep student records and their history. Exclude archived students from lists by default, and clear both lifecycle timestamps on reactivation.

## Feature structure

- Organize each feature in its own directory, with its NestJS module at the feature root.
- Place controllers, services, repositories, DTOs, and types in `controllers/`, `services/`, `repositories/`, `dto/`, and `types/` inside the feature. Create only the directories the feature needs.
- Keep Drizzle schemas in `src/database/schema/` and use `.js` extensions in relative ESM imports.

## Testing conventions

- Import Vitest functions explicitly and keep test globals disabled.
- Follow Arrange, Act, Assert (AAA), group HTTP tests by endpoint, and use descriptive English test names.
- Use small fixtures and focused helpers for repeated setup. Keep HTTP responses and other relevant assertions visible in each test.
- Isolate PostgreSQL mocks from test suites, create fresh test state for each test, and restore mocks and other resources during teardown.
- Use parameterized tests for equivalent validation cases and keep tests independent of execution order.

## Frontend conventions

- Organize domain code under `apps/web/src/features/<feature>/`. Keep UI in `components/`, query hooks in `hooks/`, response types in `types/`, and requests in `api/`.
- Keep reusable shadcn/ui primitives in `src/components/ui/` and access shared modules through the `@/` alias.
- Define page routes, sidebar entries, and route-level lazy loading together in `src/routes/app.routes.tsx`. Render pages through the main layout's outlet and use React Router links for internal navigation.
- Keep the TanStack Query provider above the router so its cache persists across page changes.
- Use Tailwind utilities and shadcn/ui theme tokens. Keep UI copy in English, preserve keyboard access, and check narrow viewports.
- Use TanStack Query for server state. Pass its abort signal to `fetch`, handle HTTP errors, and render loading, error, and empty states.
- Keep write requests in feature API modules and use TanStack Query mutations. Invalidate the feature's common query key on success so filtered lists are refreshed. Keep dialogs open on failure and disable repeated submissions while a write is pending.
- Validate student forms with the shared Zod contracts through React Hook Form. Send only changed fields in PATCH requests and skip empty updates. Confirm student status changes with an AlertDialog.
- Use relative `/api/` URLs. Vite strips the prefix and forwards requests to NestJS at `http://127.0.0.1:3000` by default. Set `API_PROXY_TARGET` in the shell or in `apps/web/.env.local` to use another local API target. Production hosting must route the same prefix to NestJS.
- Serve the frontend's `index.html` for direct requests to frontend routes such as `/classes`. Apply this history fallback after the `/api/` proxy and static asset handling.

## Shared HTTP contracts

- Keep feature HTTP schemas and their inferred types in `packages/contracts/src/<feature>/`, exported through `@dojomanager/contracts/<feature>`.
- Within each feature, put Zod schemas and private validation helpers in `<feature>.schemas.ts`, inferred types in `<feature>.types.ts`, and public exports in `index.ts`. Use `import type` where appropriate and `.js` extensions in relative ESM imports.
- Share request validation with NestJS and validate JSON responses with Zod in frontend API functions. HTTP dates are ISO strings; nullable fields remain nullable.
- Keep Drizzle persistence types inside the backend. They describe database values, including `Date`, rather than serialized HTTP responses.
- Use the `Row` suffix for persistence models, such as `StudentRow`, and the `ResponseDto` suffix for shared HTTP responses, such as `StudentResponseDto` and `StudentsResponseDto`. Apply this convention to future features.
- Follow the Mapper Pattern at the HTTP boundary. Keep persistence models in services and repositories, and have controllers call pure functions in the feature's `mappers/` directory to produce shared response DTOs. Map each contract field explicitly, serialize dates with `toISOString()`, and preserve nullable values.
- Build contracts before consumers. The root development command also watches contracts; restart standalone app development commands after editing contracts to rebuild them.
- Reuse the workspace TypeScript, Zod, and Vitest versions. Test contract validation and frontend response parsing when changing HTTP contracts.
