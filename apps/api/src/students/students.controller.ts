import { Controller, Get, Inject } from '@nestjs/common';
import type { Student } from './students.types.js';
import { StudentsService } from './students.service.js';

@Controller('students')
export class StudentsController {
  constructor(
    @Inject(StudentsService) private readonly studentsService: StudentsService,
  ) {}

  @Get()
  findAll(): Promise<Student[]> {
    return this.studentsService.findAll();
  }
}
