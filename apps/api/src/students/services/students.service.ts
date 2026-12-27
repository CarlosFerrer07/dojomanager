import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateStudentDto, UpdateStudentDto } from '@dojomanager/contracts/students';
import type { StudentRow } from '../types/students.types.js';
import { StudentsRepository } from '../repositories/students.repository.js';

@Injectable()
export class StudentsService {
  constructor(
    @Inject(StudentsRepository)
    private readonly studentsRepository: StudentsRepository,
  ) {}

  findAll(active?: boolean, archived?: boolean): Promise<StudentRow[]> {
    return this.studentsRepository.findAll(active, archived);
  }

  archiveInactiveStudents(): Promise<number> {
    return this.studentsRepository.archiveInactiveStudents();
  }

  async findOne(id: number): Promise<StudentRow> {
    const student = await this.studentsRepository.findOne(id);
    if (!student) {
      throw new NotFoundException(`Student ${id} not found`);
    }
    return student;
  }

  create(data: CreateStudentDto): Promise<StudentRow> {
    return this.studentsRepository.create({
      ...data,
      active: true,
      deactivatedAt: null,
    });
  }

  async update(id: number, data: UpdateStudentDto): Promise<StudentRow> {
    const student = await this.studentsRepository.update(id, data, new Date());
    return student ?? this.findOne(id);
  }

  async deactivate(id: number): Promise<StudentRow> {
    const now = new Date();
    const student = await this.studentsRepository.updateStatus(
      id,
      false,
      now,
      now,
    );
    return student ?? this.findOne(id);
  }

  async activate(id: number): Promise<StudentRow> {
    const student = await this.studentsRepository.updateStatus(
      id,
      true,
      null,
      new Date(),
    );
    return student ?? this.findOne(id);
  }
}
