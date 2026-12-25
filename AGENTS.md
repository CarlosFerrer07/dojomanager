# Project guidelines

- Stack: React, Vite, TypeScript, NestJS, PostgreSQL, Drizzle, and pnpm workspaces.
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
