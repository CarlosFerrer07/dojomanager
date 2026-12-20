import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne, or } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service.js';
import { students } from '../../database/schema/students.js';
import type { Student } from '../types/students.types.js';

@Injectable()
export class StudentsRepository {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService,
  ) {}

  async findAll(active?: boolean): Promise<Student[]> {
    const query = this.databaseService.db.select().from(students);
    return active === undefined
      ? query
      : query.where(eq(students.active, active));
  }

  async findOne(id: number): Promise<Student | undefined> {
    const [student] = await this.databaseService.db
      .select()
      .from(students)
      .where(eq(students.id, id));
    return student;
  }

  async create(data: typeof students.$inferInsert): Promise<Student> {
    const [student] = await this.databaseService.db
      .insert(students)
      .values(data)
      .returning();
    return student;
  }

  async update(
    id: number,
    data: Partial<
      Pick<typeof students.$inferInsert, 'firstName' | 'lastName' | 'email'>
    >,
    updatedAt: Date,
  ): Promise<Student | undefined> {
    const [student] = await this.databaseService.db
      .update(students)
      .set({ ...data, updatedAt })
      .where(
        and(
          eq(students.id, id),
          or(
            data.firstName === undefined
              ? undefined
              : ne(students.firstName, data.firstName),
            data.lastName === undefined
              ? undefined
              : ne(students.lastName, data.lastName),
            data.email === undefined
              ? undefined
              : ne(students.email, data.email),
          ),
        ),
      )
      .returning();
    return student;
  }

  async updateStatus(
    id: number,
    active: boolean,
    deactivatedAt: Date | null,
    updatedAt: Date,
  ): Promise<Student | undefined> {
    const [student] = await this.databaseService.db
      .update(students)
      .set({ active, deactivatedAt, updatedAt })
      .where(and(eq(students.id, id), ne(students.active, active)))
      .returning();
    return student;
  }
}
