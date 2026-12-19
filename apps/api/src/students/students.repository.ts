import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { students } from '../database/schema/students.js';
import type { Student } from './students.types.js';

@Injectable()
export class StudentsRepository {
  constructor(
    @Inject(DatabaseService) private readonly databaseService: DatabaseService,
  ) {}

  async findAll(): Promise<Student[]> {
    return this.databaseService.db.select().from(students);
  }
}
