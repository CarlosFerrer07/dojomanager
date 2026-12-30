import { Inject, Injectable } from '@nestjs/common';
import type { ClassRow } from '../types/classes.types.js';
import { ClassesRepository } from '../repositories/classes.repository.js';

@Injectable()
export class ClassesService {
  constructor(
    @Inject(ClassesRepository)
    private readonly classesRepository: ClassesRepository,
  ) {}

  findAll(): Promise<ClassRow[]> {
    return this.classesRepository.findAll();
  }
}
