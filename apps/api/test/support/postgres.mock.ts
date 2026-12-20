import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import type { QueryConfig, QueryResult } from 'pg';
import { vi } from 'vitest';

export function createPostgresMock() {
  const pool = new Pool();
  const client: {
    query(config: QueryConfig, values: unknown[]): Promise<QueryResult>;
  } = pool;
  const query = vi.spyOn(client, 'query');
  query.mockRejectedValue(new Error('Unexpected PostgreSQL query'));

  return {
    db: drizzle({ client: pool }),
    query,
    mockRows(...rows: unknown[][]) {
      query.mockResolvedValueOnce({
        rows,
        rowCount: rows.length,
        command: '',
        oid: 0,
        fields: [],
      });
    },
    async close() {
      query.mockRestore();
      await pool.end();
    },
  };
}
