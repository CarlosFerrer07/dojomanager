import { Inject, Injectable, Logger } from '@nestjs/common';
import type { OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnApplicationShutdown {
  private readonly pool: Pool;
  readonly db: NodePgDatabase;

  constructor(@Inject(ConfigService) config: ConfigService) {
    this.pool = new Pool({
      connectionString: config.getOrThrow<string>('DATABASE_URL'),
    });
    const logger = new Logger(DatabaseService.name);
    this.pool.on('error', (error: Error) => {
      logger.error('An idle PostgreSQL connection failed', error.stack);
    });
    this.db = drizzle({ client: this.pool });
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}
