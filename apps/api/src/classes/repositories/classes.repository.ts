import { Inject, Injectable } from '@nestjs/common';
import { asc } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service.js';
import { classes } from '../../database/schema/classes.js';
import type { ClassRow } from '../types/classes.types.js';

@Injectable()
export class ClassesRepository {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService,
  ) {}

  async findAll(): Promise<ClassRow[]> {
    return this.databaseService.db
      .select()
      .from(classes)
      .orderBy(asc(classes.id));
  }
}
