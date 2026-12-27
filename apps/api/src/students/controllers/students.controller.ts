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
import { toStudentResponseDto } from '../mappers/students.mapper.js';
import { StudentsService } from '../services/students.service.js';
import {
  createStudentSchema,
  studentIdSchema,
  studentsQuerySchema,
  updateStudentSchema,
} from '@dojomanager/contracts/students';
import type {
  CreateStudentDto,
  StudentResponseDto,
  StudentsQueryDto,
  StudentsResponseDto,
  UpdateStudentDto,
} from '@dojomanager/contracts/students';

@Controller('students')
@UsePipes(StandardSchemaValidationPipe)
export class StudentsController {
  constructor(
    @Inject(StudentsService) private readonly studentsService: StudentsService,
  ) {}

  @Get()
  async findAll(
    @Query({ schema: studentsQuerySchema }) query: StudentsQueryDto,
  ): Promise<StudentsResponseDto> {
    const students = await this.studentsService.findAll(
      query.active,
      query.archived,
    );
    return students.map(toStudentResponseDto);
  }

  @Get(':id')
  async findOne(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<StudentResponseDto> {
    const student = await this.studentsService.findOne(id);
    return toStudentResponseDto(student);
  }

  @Post()
  async create(
    @Body({ schema: createStudentSchema }) body: CreateStudentDto,
  ): Promise<StudentResponseDto> {
    const student = await this.studentsService.create(body);
    return toStudentResponseDto(student);
  }

  @Patch(':id')
  async update(
    @Param('id', { schema: studentIdSchema }) id: number,
    @Body({ schema: updateStudentSchema }) body: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    const student = await this.studentsService.update(id, body);
    return toStudentResponseDto(student);
  }

  @Patch(':id/deactivate')
  async deactivate(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<StudentResponseDto> {
    const student = await this.studentsService.deactivate(id);
    return toStudentResponseDto(student);
  }

  @Patch(':id/activate')
  async activate(
    @Param('id', { schema: studentIdSchema }) id: number,
  ): Promise<StudentResponseDto> {
    const student = await this.studentsService.activate(id);
    return toStudentResponseDto(student);
  }
}
