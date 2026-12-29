import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, isNotNull, isNull, lt, ne, or, sql } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service.js';
import { students } from '../../database/schema/students.js';
import type {
  StudentRow,
  StudentInsert,
  StudentUpdate,
} from '../types/students.types.js';

@Injectable()
export class StudentsRepository {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService,
  ) {}

  async findAll(active?: boolean, archived = false): Promise<StudentRow[]> {
    return this.databaseService.db
      .select()
      .from(students)
      .where(
        and(
          archived
            ? isNotNull(students.archivedAt)
            : isNull(students.archivedAt),
          active === undefined ? undefined : eq(students.active, active),
        ),
      )
      .orderBy(asc(students.id));
  }

  async archiveInactiveStudents(): Promise<number> {
    const now = sql`statement_timestamp()`;
    const cutoff = sql`((${now} AT TIME ZONE 'UTC') - interval '12 months') AT TIME ZONE 'UTC'`;
    const result = await this.databaseService.db
      .update(students)
      .set({ archivedAt: now, updatedAt: now })
      .where(
        and(
          eq(students.active, false),
          isNotNull(students.deactivatedAt),
          lt(students.deactivatedAt, cutoff),
          isNull(students.archivedAt),
        ),
      );
    return result.rowCount ?? 0;
  }

  async findOne(id: number): Promise<StudentRow | undefined> {
    const [student] = await this.databaseService.db
      .select()
      .from(students)
      .where(eq(students.id, id));
    return student;
  }

  async create(data: StudentInsert): Promise<StudentRow> {
    const [student] = await this.databaseService.db
      .insert(students)
      .values(data)
      .returning();
    return student;
  }

  async update(
    id: number,
    data: StudentUpdate,
    updatedAt: Date,
  ): Promise<StudentRow | undefined> {
    const changes = or(
      data.firstName === undefined
        ? undefined
        : ne(students.firstName, data.firstName),
      data.lastName === undefined
        ? undefined
        : ne(students.lastName, data.lastName),
      data.email === undefined ? undefined : ne(students.email, data.email),
    );

    if (changes === undefined) {
      return undefined;
    }

    const [student] = await this.databaseService.db
      .update(students)
      .set({ ...data, updatedAt })
      .where(and(eq(students.id, id), changes))
      .returning();
    return student;
  }

  async updateStatus(
    id: number,
    active: boolean,
    deactivatedAt: Date | null,
    updatedAt: Date,
  ): Promise<StudentRow | undefined> {
    const [student] = await this.databaseService.db
      .update(students)
      .set({
        active,
        deactivatedAt,
        archivedAt: active ? null : undefined,
        updatedAt,
      })
      .where(and(eq(students.id, id), ne(students.active, active)))
      .returning();
    return student;
  }
}
