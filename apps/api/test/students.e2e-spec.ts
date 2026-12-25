import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';
import {
  studentFixture,
  studentInput,
  studentRow,
} from './fixtures/student.fixture.js';
import { createPostgresMock } from './support/postgres.mock.js';

const invalidIds = ['0', '-1', '1.5', '2147483648', 'abc', '1e2'];

const invalidStudentData = [
  { firstName: ' ' },
  { lastName: null },
  { email: 'invalid' },
  { active: false },
  { archivedAt: '2026-01-01T00:00:00.000Z' },
  { deactivatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 1 },
  { unknown: true },
];

const modificationTime = '2026-02-01T00:00:00.000Z';

describe('Students (e2e)', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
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
    http = request(app.getHttpServer());
  });

  afterEach(async () => {
    vi.useRealTimers();
    try {
      await app.close();
    } finally {
      await postgres.close();
    }
  });

  describe('GET /students', () => {
    it('returns active and inactive students whose archive date is null by default', async () => {
      const activeStudent = studentFixture();
      const inactiveStudent = studentFixture({ id: 2, active: false });
      postgres.mockRows(studentRow(activeStudent), studentRow(inactiveStudent));

      const response = await http.get('/students');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([activeStudent, inactiveStudent]);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('"students"."archived_at" is null'),
        }),
        [],
      );
    });

    it('returns an empty array when no students exist', async () => {
      postgres.mockRows();

      const response = await http.get('/students');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it.each([true, false])(
      'returns students filtered by active=%s',
      async (active) => {
        const student = studentFixture({ active });
        postgres.mockRows(studentRow(student));

        const response = await http.get('/students').query({ active });

        expect(response.status).toBe(200);
        expect(response.body).toEqual([student]);
        expect(postgres.query).toHaveBeenCalledWith(
          expect.objectContaining({
            text: expect.stringContaining('"students"."active" = $1'),
          }),
          [active],
        );
      },
    );

    it.each([true, false])(
      'combines archived=%s with active=false',
      async (archived) => {
        const student = studentFixture({
          active: false,
          archivedAt: archived ? modificationTime : null,
        });
        postgres.mockRows(studentRow(student));

        const response = await http
          .get('/students')
          .query({ archived, active: false });

        expect(response.status).toBe(200);
        expect(response.body).toEqual([student]);
        expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            text: expect.stringContaining(
              `"students"."archived_at" is ${archived ? 'not null' : 'null'} and "students"."active" = $1`,
            ),
          }),
          [false],
        );
      },
    );

    it.each([
      'active=yes',
      'active=1',
      'active=true&active=false',
      'archived=yes',
      'archived=1',
      'archived=true&archived=false',
      'unknown=true',
    ])('returns 400 for invalid query parameters: %s', async (params) => {
      const response = await http.get('/students?' + params);

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });
  });

  describe('GET /students/:id', () => {
    it('returns the student matching the requested id', async () => {
      const student = studentFixture();
      postgres.mockRows(studentRow(student));

      const response = await http.get('/students/1');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(student);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('"students"."id" = $1'),
        }),
        [1],
      );
    });

    it.each(invalidIds)('returns 400 for invalid id %s', async (id) => {
      const response = await http.get('/students/' + id);

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 when the requested student does not exist', async () => {
      postgres.mockRows();

      const response = await http.get('/students/99');

      expect(response.status).toBe(404);
    });
  });

  describe('POST /students', () => {
    it('creates an active student with trimmed names and no deactivation date', async () => {
      const student = studentFixture();
      const input = { ...studentInput, firstName: ' Alex ' };
      postgres.mockRows(studentRow(student));

      const response = await http.post('/students').send(input);

      expect(response.status).toBe(201);
      expect(response.body).toEqual(student);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('insert into "students"'),
        }),
        ['Alex', 'Lee', studentInput.email, true, null],
      );
    });

    it.each(invalidStudentData)(
      'returns 400 for invalid creation data %j',
      async (invalid) => {
        const input = { ...studentInput, ...invalid };

        const response = await http.post('/students').send(input);

        expect(response.status).toBe(400);
        expect(postgres.query).not.toHaveBeenCalled();
      },
    );

    it('returns 400 when required creation fields are missing', async () => {
      const response = await http.post('/students').send({});

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });
  });

  describe('PATCH /students/:id', () => {
    it('updates only the supplied fields and sets updatedAt to the current time', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(modificationTime));
      const input = { firstName: 'Taylor' };
      const updatedStudent = studentFixture({
        ...input,
        updatedAt: modificationTime,
      });
      postgres.mockRows(studentRow(updatedStudent));

      const response = await http.patch('/students/1').send(input);

      expect(response.status).toBe(200);
      expect(response.body).toEqual(updatedStudent);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('"students"."first_name" <>'),
        }),
        ['Taylor', modificationTime, 1, 'Taylor'],
      );
    });

    it('preserves updatedAt when the supplied fields are unchanged', async () => {
      const student = studentFixture();
      postgres.mockRows();
      postgres.mockRows(studentRow(student));

      const response = await http
        .patch('/students/1')
        .send({ firstName: student.firstName });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(student);
      expect(postgres.query).toHaveBeenCalledTimes(2);
    });

    it.each(invalidIds)('returns 400 for invalid id %s', async (id) => {
      const response = await http.patch('/students/' + id).send(studentInput);

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it.each(invalidStudentData)(
      'returns 400 for invalid update data %j',
      async (invalid) => {
        const response = await http.patch('/students/1').send(invalid);

        expect(response.status).toBe(400);
        expect(postgres.query).not.toHaveBeenCalled();
      },
    );

    it('returns 400 when the update body is empty', async () => {
      const response = await http.patch('/students/1').send({});

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 when the student to update does not exist', async () => {
      postgres.mockRows();
      postgres.mockRows();

      const response = await http.patch('/students/99').send(studentInput);

      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /students/:id/deactivate', () => {
    it('deactivates an active student and sets both timestamps to the current time', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(modificationTime));
      const deactivatedStudent = studentFixture({
        active: false,
        deactivatedAt: modificationTime,
        updatedAt: modificationTime,
      });
      postgres.mockRows(studentRow(deactivatedStudent));

      const response = await http.patch('/students/1/deactivate');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(deactivatedStudent);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining('"students"."active" <>'),
        }),
        [false, modificationTime, modificationTime, 1, false],
      );
    });

    it('preserves both timestamps when the student is already inactive', async () => {
      const inactiveStudent = studentFixture({
        active: false,
        deactivatedAt: modificationTime,
        updatedAt: modificationTime,
      });
      postgres.mockRows();
      postgres.mockRows(studentRow(inactiveStudent));

      const response = await http.patch('/students/1/deactivate');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(inactiveStudent);
      expect(postgres.query).toHaveBeenCalledTimes(2);
    });

    it('preserves an unknown historical deactivation date', async () => {
      const inactiveStudent = studentFixture({ id: 2, active: false });
      postgres.mockRows();
      postgres.mockRows(studentRow(inactiveStudent));

      const response = await http.patch('/students/2/deactivate');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(inactiveStudent);
    });

    it.each(invalidIds)('returns 400 for invalid id %s', async (id) => {
      const response = await http.patch('/students/' + id + '/deactivate');

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 when the student to deactivate does not exist', async () => {
      postgres.mockRows();
      postgres.mockRows();

      const response = await http
        .patch('/students/99/deactivate')
        .send(studentInput);

      expect(response.status).toBe(404);
    });
  });

  describe('PATCH /students/:id/activate', () => {
    it('reactivates an archived student and clears both lifecycle timestamps', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(modificationTime));
      const activeStudent = studentFixture({ updatedAt: modificationTime });
      postgres.mockRows(studentRow(activeStudent));

      const response = await http.patch('/students/1/activate');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(activeStudent);
      expect(postgres.query).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining(
            '"deactivated_at" = $2, "archived_at" = $3',
          ),
        }),
        [true, null, null, modificationTime, 1, true],
      );
    });

    it('preserves updatedAt when the student is already active', async () => {
      const activeStudent = studentFixture();
      postgres.mockRows();
      postgres.mockRows(studentRow(activeStudent));

      const response = await http.patch('/students/1/activate');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(activeStudent);
      expect(postgres.query).toHaveBeenCalledTimes(2);
    });

    it.each(invalidIds)('returns 400 for invalid id %s', async (id) => {
      const response = await http.patch('/students/' + id + '/activate');

      expect(response.status).toBe(400);
      expect(postgres.query).not.toHaveBeenCalled();
    });

    it('returns 404 when the student to reactivate does not exist', async () => {
      postgres.mockRows();
      postgres.mockRows();

      const response = await http
        .patch('/students/99/activate')
        .send(studentInput);

      expect(response.status).toBe(404);
    });
  });
});
