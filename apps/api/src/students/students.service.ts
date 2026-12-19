import { Inject, Injectable } from '@nestjs/common';
import type { Student } from './students.types.js';
import { StudentsRepository } from './students.repository.js';

@Injectable()
export class StudentsService {
  constructor(
    @Inject(StudentsRepository)
    private readonly studentsRepository: StudentsRepository,
  ) {}

  findAll(): Promise<Student[]> {
    return this.studentsRepository.findAll();
  }
}
