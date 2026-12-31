import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { and, asc, DrizzleQueryError, eq, ne, or, sql } from 'drizzle-orm';
import { DatabaseError } from 'pg';
import { DatabaseService } from '../../database/database.service.js';
import { classes } from '../../database/schema/classes.js';
import type {
  ClassInsert,
  ClassRow,
  ClassUpdate,
} from '../types/classes.types.js';

@Injectable()
export class ClassesRepository {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService,
  ) {}

  async findAll(active?: boolean): Promise<ClassRow[]> {
    return this.databaseService.db
      .select()
      .from(classes)
      .where(active === undefined ? undefined : eq(classes.active, active))
      .orderBy(asc(classes.id));
  }

  async findOne(id: number): Promise<ClassRow | undefined> {
    const [row] = await this.databaseService.db
      .select()
      .from(classes)
      .where(eq(classes.id, id));
    return row;
  }

  async create(data: ClassInsert): Promise<ClassRow> {
    const [row] = await this.write(
      this.databaseService.db.insert(classes).values(data).returning(),
    );
    return row;
  }

  async update(id: number, data: ClassUpdate): Promise<ClassRow | undefined> {
    const changes = or(
      data.name === undefined ? undefined : ne(classes.name, data.name),
      data.description === undefined
        ? undefined
        : sql`${classes.description} is distinct from ${data.description}`,
      data.startsAt === undefined
        ? undefined
        : ne(classes.startsAt, data.startsAt),
      data.endsAt === undefined ? undefined : ne(classes.endsAt, data.endsAt),
      data.capacity === undefined
        ? undefined
        : ne(classes.capacity, data.capacity),
    );
    if (changes === undefined) {
      return undefined;
    }

    // The schedule check validates the resulting row, including any omitted date.
    const [row] = await this.write(
      this.databaseService.db
        .update(classes)
        .set({ ...data, updatedAt: sql`clock_timestamp()` })
        .where(and(eq(classes.id, id), changes))
        .returning(),
    );
    return row;
  }

  async updateStatus(
    id: number,
    active: boolean,
  ): Promise<ClassRow | undefined> {
    const [row] = await this.write(
      this.databaseService.db
        .update(classes)
        .set({ active, updatedAt: sql`clock_timestamp()` })
        .where(and(eq(classes.id, id), ne(classes.active, active)))
        .returning(),
    );
    return row;
  }

  private async write(query: PromiseLike<ClassRow[]>): Promise<ClassRow[]> {
    try {
      return await query;
    } catch (error) {
      const cause = error instanceof DrizzleQueryError ? error.cause : error;
      if (cause instanceof DatabaseError) {
        if (cause.code === '23514') {
          if (cause.constraint === 'classes_valid_schedule') {
            throw new BadRequestException('End date must be after start date');
          }
          if (cause.constraint === 'classes_capacity_positive') {
            throw new BadRequestException('Capacity must be positive');
          }
        }
        if (
          cause.code === '23505' ||
          cause.code === '23503' ||
          cause.code === '23P01'
        ) {
          throw new ConflictException('Class conflicts with existing data');
        }
      }
      throw error;
    }
  }
}
