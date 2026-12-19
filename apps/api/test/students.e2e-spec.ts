import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { DatabaseService } from '../src/database/database.service.js';
import { students } from '../src/database/schema/students.js';

describe('Students (e2e)', () => {
  let app: INestApplication<App>;
  const from =
    vi.fn<
      (table: typeof students) => Promise<(typeof students.$inferSelect)[]>
    >();
  const select = vi.fn(() => ({ from }));

  beforeEach(async () => {
    from.mockReset();
    select.mockClear();
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DatabaseService)
      .useValue({ db: { select } })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns all students, including inactive students', async () => {
    const date = new Date('2026-01-01T00:00:00.000Z');
    const records: (typeof students.$inferSelect)[] = [
      {
        id: 1,
        firstName: 'Alex',
        lastName: 'Lee',
        email: 'alex@example.com',
        active: true,
        createdAt: date,
        updatedAt: date,
      },
      {
        id: 2,
        firstName: 'Sam',
        lastName: 'Kim',
        email: 'sam@example.com',
        active: false,
        createdAt: date,
        updatedAt: date,
      },
    ];
    from.mockResolvedValue(records);

    await request(app.getHttpServer())
      .get('/students')
      .expect(200)
      .expect(
        records.map((record) => ({
          ...record,
          createdAt: record.createdAt.toISOString(),
          updatedAt: record.updatedAt.toISOString(),
        })),
      );

    expect(select).toHaveBeenCalledOnce();
    expect(from).toHaveBeenCalledWith(students);
  });

  it('returns an empty array when there are no students', async () => {
    from.mockResolvedValue([]);

    await request(app.getHttpServer()).get('/students').expect(200).expect([]);
  });
});
