import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  studentFixture,
  studentRow,
} from '../../../test/fixtures/student.fixture.js';
import { createPostgresMock } from '../../../test/support/postgres.mock.js';
import { DatabaseService } from '../../database/database.service.js';
import { StudentsRepository } from './students.repository.js';

describe('StudentsRepository', () => {
  let moduleFixture: TestingModule;
  let repository: StudentsRepository;
  let postgres: ReturnType<typeof createPostgresMock>;

  beforeEach(async () => {
    postgres = createPostgresMock();
    moduleFixture = await Test.createTestingModule({
      providers: [
        StudentsRepository,
        { provide: DatabaseService, useValue: { db: postgres.db } },
      ],
    }).compile();
    repository = moduleFixture.get(StudentsRepository);
  });

  afterEach(async () => {
    try {
      await moduleFixture.close();
    } finally {
      await postgres.close();
    }
  });

  describe('archiveInactiveStudents', () => {
    it('updates both timestamps in one conditional statement and returns the affected count', async () => {
      postgres.mockRows([1], [2]);
      postgres.mockRows();

      const firstCount = await repository.archiveInactiveStudents();
      const secondCount = await repository.archiveInactiveStudents();

      expect(firstCount).toBe(2);
      expect(secondCount).toBe(0);
      expect(postgres.query).toHaveBeenCalledTimes(2);
      for (const [query, parameters] of postgres.query.mock.calls) {
        expect(parameters).toEqual([false]);
        expect(query.text).toContain(
          'update "students" set "archived_at" = statement_timestamp(), "updated_at" = statement_timestamp()',
        );
        expect(query.text).toContain(
          `where ("students"."active" = $1 and "students"."deactivated_at" is not null and "students"."deactivated_at" < ((statement_timestamp() AT TIME ZONE 'UTC') - interval '12 months') AT TIME ZONE 'UTC' and "students"."archived_at" is null)`,
        );
      }
    });
  });

  describe('update', () => {
    it.each([
      { description: 'an empty object', data: {} },
      { description: 'one undefined field', data: { firstName: undefined } },
      {
        description: 'all fields undefined',
        data: { firstName: undefined, lastName: undefined, email: undefined },
      },
    ])(
      'returns undefined without querying PostgreSQL for $description',
      async ({ data }) => {
        const updatedAt = new Date('2026-02-01T00:00:00.000Z');

        const result = await repository.update(1, data, updatedAt);

        expect(result).toBeUndefined();
        expect(postgres.query).not.toHaveBeenCalled();
      },
    );

    it('updates a defined field when another field is undefined', async () => {
      const updatedAt = new Date('2026-02-01T00:00:00.000Z');
      const student = studentFixture({
        firstName: 'Taylor',
        updatedAt: updatedAt.toISOString(),
      });
      postgres.mockRows(studentRow(student));

      const result = await repository.update(
        1,
        { firstName: 'Taylor', lastName: undefined },
        updatedAt,
      );

      expect(result).toMatchObject({
        firstName: 'Taylor',
        lastName: student.lastName,
        updatedAt,
      });
      expect(postgres.query).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          text: expect.stringContaining('"students"."first_name" <>'),
        }),
        ['Taylor', updatedAt.toISOString(), 1, 'Taylor'],
      );
    });
  });
});
