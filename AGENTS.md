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
