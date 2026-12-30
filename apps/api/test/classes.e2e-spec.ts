import { classesResponseSchema } from '@dojomanager/contracts/classes';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';
import { createPostgresMock } from './support/postgres.mock.js';

describe('GET /classes', () => {
  let app: INestApplication<App>;
  let postgres: ReturnType<typeof createPostgresMock>;

  beforeEach(async () => {
    postgres = createPostgresMock();
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({ db: postgres.db })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    try {
      await app.close();
    } finally {
      await postgres.close();
    }
  });

  it('returns active and inactive classes ordered by ID with UTC ISO dates', async () => {
    const createdAt = '2026-01-01 10:00:00+01';
    const updatedAt = '2026-01-02 10:30:00+01';
    // Drizzle reads PostgreSQL result rows in column-selection order.
    postgres.mockRows(
      [
        1,
        'Karate',
        'Beginner class',
        '2026-01-03 14:00:00.123+01',
        '2026-01-03 15:00:00.456+01',
        12,
        true,
        createdAt,
        updatedAt,
      ],
      [
        2,
        'Judo',
        null,
        '2026-01-03 10:00:00+01',
        '2026-01-03 11:00:00+01',
        8,
        false,
        createdAt,
        updatedAt,
      ],
    );

    const response = await request(app.getHttpServer()).get('/classes');

    expect(response.status).toBe(200);
    const body: unknown = response.body;
    expect(body).toStrictEqual([
      {
        id: 1,
        name: 'Karate',
        description: 'Beginner class',
        startsAt: '2026-01-03T13:00:00.123Z',
        endsAt: '2026-01-03T14:00:00.456Z',
        capacity: 12,
        active: true,
        createdAt: '2026-01-01T09:00:00.000Z',
        updatedAt: '2026-01-02T09:30:00.000Z',
      },
      {
        id: 2,
        name: 'Judo',
        description: null,
        startsAt: '2026-01-03T09:00:00.000Z',
        endsAt: '2026-01-03T10:00:00.000Z',
        capacity: 8,
        active: false,
        createdAt: '2026-01-01T09:00:00.000Z',
        updatedAt: '2026-01-02T09:30:00.000Z',
      },
    ]);
    expect(classesResponseSchema.safeParse(body).success).toBe(true);
    expect(postgres.query).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.stringContaining('order by "classes"."id" asc'),
      }),
      [],
    );
  });

  it('returns an empty class list when no classes exist', async () => {
    postgres.mockRows();

    const response = await request(app.getHttpServer()).get('/classes');

    expect(response.status).toBe(200);
    expect(classesResponseSchema.parse(response.body)).toStrictEqual([]);
  });
});
