import {
  classSchema,
  classesResponseSchema,
} from '@dojomanager/contracts/classes';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DatabaseError } from 'pg';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';
import {
  classFixture,
  classInput,
  classRow,
} from './fixtures/class.fixture.js';
import { createPostgresMock } from './support/postgres.mock.js';

describe('Classes HTTP API', () => {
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

  describe('GET /classes', () => {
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

    it.each([true, false])(
      'filters active=%s and keeps ascending ID order',
      async (active) => {
        const row = classFixture({ active });
        postgres.mockRows(classRow(row));

        const response = await request(app.getHttpServer())
          .get('/classes')
          .query({ active });

        expect(response.status).toBe(200);
        expect(classesResponseSchema.parse(response.body)).toEqual([row]);
        expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            text: expect.stringContaining(
              'where "classes"."active" = $1 order by "classes"."id" asc',
            ),
          }),
          [active],
        );
      },
    );

    it.each(['active=yes', 'active=true&active=false', 'archived=true'])(
      'rejects invalid query %s before accessing the database',
      async (query) => {
        const response = await request(app.getHttpServer()).get(
          `/classes?${query}`,
        );

        expect(response.status).toBe(400);
        expect(postgres.query).not.toHaveBeenCalled();
      },
    );
  });

  describe('GET /classes/:id', () => {
    it('returns an inactive class by ID', async () => {
      const row = classFixture({ active: false });
      postgres.mockRows(classRow(row));

      const response = await request(app.getHttpServer()).get('/classes/1');

      expect(response.status).toBe(200);
      expect(classSchema.parse(response.body)).toEqual(row);
      expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          text: expect.stringContaining('where "classes"."id" = $1'),
        }),
        [1],
      );
    });

    it('returns 404 for a missing class', async () => {
      postgres.mockRows();

      const response = await request(app.getHttpServer()).get('/classes/99');

      expect(response.status).toBe(404);
    });

    it.each(['abc', '0', '2147483648'])('rejects invalid ID %s', async (id) => {
      const response = await request(app.getHttpServer()).get(`/classes/${id}`);

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });
  });

  describe('POST /classes', () => {
    it('creates an active class with a trimmed name and a null description', async () => {
      const row = classFixture();
      postgres.mockRows(classRow(row));

      const response = await request(app.getHttpServer())
        .post('/classes')
        .send({ ...classInput, name: ' Karate ' });

      expect(response.status).toBe(201);
      expect(classSchema.parse(response.body)).toEqual(row);
      expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          text: expect.stringContaining(
            'values (default, $1, $2, $3, $4, $5, default, default, default)',
          ),
        }),
        [row.name, null, row.startsAt, row.endsAt, row.capacity],
      );
    });

    it.each([
      { name: ' ' },
      { capacity: 2147483648 },
      { capacity: 0 },
      { capacity: 1.5 },
      { endsAt: classInput.startsAt },
      { endsAt: '2026-01-03T10:00:00.4567Z' },
      { active: false },
    ])('rejects invalid creation fields %j', async (overrides) => {
      const response = await request(app.getHttpServer())
        .post('/classes')
        .send({ ...classInput, ...overrides });

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 409 for a database uniqueness conflict', async () => {
      const error = new DatabaseError('duplicate key', 0, 'error');
      error.code = '23505';
      postgres.query.mockRejectedValueOnce(error);

      const response = await request(app.getHttpServer())
        .post('/classes')
        .send(classInput);

      expect(response.status).toBe(409);
      expect(response.body).toMatchObject({
        message: 'Class conflicts with existing data',
      });
    });
  });

  describe('PATCH /classes/:id', () => {
    it.each([
      ['startsAt', 'starts_at', '2026-01-03T09:30:00.000Z'],
      ['endsAt', 'ends_at', '2026-01-03T11:00:00.000Z'],
    ])('updates only %s and the timestamp', async (field, column, date) => {
      const row = classFixture({
        [field]: date,
        updatedAt: '2026-01-04T00:00:00.000Z',
      });
      postgres.mockRows(classRow(row));

      const response = await request(app.getHttpServer())
        .patch('/classes/1')
        .send({ [field]: date });

      expect(response.status).toBe(200);
      expect(classSchema.parse(response.body)).toEqual(row);
      expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          text: expect.stringContaining(
            `set "${column}" = $1, "updated_at" = clock_timestamp() where`,
          ),
        }),
        [date, 1, date],
      );
    });

    it.each([{ startsAt: classInput.endsAt }, { endsAt: classInput.startsAt }])(
      'rejects a partial update that violates the stored schedule %j',
      async (input) => {
        const error = new DatabaseError('check violation', 0, 'error');
        error.code = '23514';
        error.constraint = 'classes_valid_schedule';
        postgres.query.mockRejectedValueOnce(error);

        const response = await request(app.getHttpServer())
          .patch('/classes/1')
          .send(input);

        expect(response.status).toBe(400);
        expect(response.body).toMatchObject({
          message: 'End date must be after start date',
        });
        expect(postgres.query).toHaveBeenCalledTimes(1);
      },
    );

    it('clears the description and keeps updatedAt when the same patch is repeated', async () => {
      const row = classFixture({ updatedAt: '2026-01-04T00:00:00.000Z' });
      postgres.mockRows(classRow(row));
      postgres.mockRows();
      postgres.mockRows(classRow(row));

      const first = await request(app.getHttpServer())
        .patch('/classes/1')
        .send({ description: null });
      const second = await request(app.getHttpServer())
        .patch('/classes/1')
        .send({ description: null });

      expect(first.status).toBe(200);
      expect(second.status).toBe(200);
      expect(classSchema.parse(first.body)).toEqual(row);
      expect(classSchema.parse(second.body)).toEqual(row);
      expect(postgres.query).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          text: expect.stringContaining(
            '"classes"."description" is distinct from $3',
          ),
        }),
        [null, 1, null],
      );
    });

    it.each([{}, { active: true }, { capacity: -1 }, { extra: 'value' }])(
      'rejects invalid update fields %j',
      async (input) => {
        const response = await request(app.getHttpServer())
          .patch('/classes/1')
          .send(input);

        expect(response.status).toBe(400);
        expect(postgres.query).not.toHaveBeenCalled();
      },
    );

    it('rejects an invalid ID', async () => {
      const response = await request(app.getHttpServer())
        .patch('/classes/1.5')
        .send({ capacity: 10 });

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 for a missing class', async () => {
      postgres.mockRows();
      postgres.mockRows();

      const response = await request(app.getHttpServer())
        .patch('/classes/99')
        .send({ capacity: 10 });

      expect(response.status).toBe(404);
    });
  });

  describe.each([
    ['deactivate', false],
    ['activate', true],
  ])('PATCH /classes/:id/%s', (action, active) => {
    it('changes the status and keeps updatedAt when the request is repeated', async () => {
      const row = classFixture({
        active,
        updatedAt: '2026-01-04T00:00:00.000Z',
      });
      postgres.mockRows(classRow(row));
      postgres.mockRows();
      postgres.mockRows(classRow(row));

      const first = await request(app.getHttpServer()).patch(
        `/classes/1/${action}`,
      );
      const second = await request(app.getHttpServer()).patch(
        `/classes/1/${action}`,
      );

      expect(first.status).toBe(200);
      expect(second.status).toBe(200);
      expect(classSchema.parse(first.body)).toEqual(row);
      expect(classSchema.parse(second.body)).toEqual(row);
      expect(postgres.query).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          text: expect.stringContaining(
            'set "active" = $1, "updated_at" = clock_timestamp() where ("classes"."id" = $2 and "classes"."active" <> $3)',
          ),
        }),
        [active, 1, active],
      );
      expect(postgres.query).toHaveBeenCalledTimes(3);
    });

    it('rejects an invalid ID', async () => {
      const response = await request(app.getHttpServer()).patch(
        `/classes/0/${action}`,
      );

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 for a missing class', async () => {
      postgres.mockRows();
      postgres.mockRows();

      const response = await request(app.getHttpServer()).patch(
        `/classes/99/${action}`,
      );

      expect(response.status).toBe(404);
    });
  });
});
