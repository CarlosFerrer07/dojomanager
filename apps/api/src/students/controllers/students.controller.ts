import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  StandardSchemaValidationPipe,
  UsePipes,
} from '@nestjs/common';
import type { Student } from '../types/students.types.js';
import { StudentsService } from '../services/students.service.js';
import {
  createStudentSchema,
  studentIdSchema,
  studentsQuerySchema,
  updateStudentSchema,
} from '@dojomanager/contracts/students';
import type {
  CreateStudentDto,
  StudentsQueryDto,
  UpdateStudentDto,
} from '@dojomanager/contracts/students';

@Controller('students')
@UsePipes(StandardSchemaValidationPipe)
export class StudentsController {
  constructor(
    @Inject(StudentsService) private readonly studentsService: StudentsService,
  ) {}

  @Get()
  findAll(
    @Query({ schema: studentsQuerySchema }) query: StudentsQueryDto,
  ): Promise<Student[]> {
    return this.studentsService.findAll(query.active, query.archived);
  }

  @Get(':id')
  findOne(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<Student> {
    return this.studentsService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createStudentSchema }) body: CreateStudentDto,
  ): Promise<Student> {
    return this.studentsService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: studentIdSchema }) id: number,
    @Body({ schema: updateStudentSchema }) body: UpdateStudentDto,
  ): Promise<Student> {
    return this.studentsService.update(id, body);
  }

  @Patch(':id/deactivate')
  deactivate(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<Student> {
    return this.studentsService.deactivate(id);
  }

  @Patch(':id/activate')
  activate(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<Student> {
    return this.studentsService.activate(id);
  }
}
