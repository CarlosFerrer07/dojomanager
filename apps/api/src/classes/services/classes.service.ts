import type {
  CreateClassDto,
  UpdateClassDto,
} from '@dojomanager/contracts/classes';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ClassRow } from '../types/classes.types.js';
import { ClassesRepository } from '../repositories/classes.repository.js';

@Injectable()
export class ClassesService {
  constructor(
    @Inject(ClassesRepository)
    private readonly classesRepository: ClassesRepository,
  ) {}

  findAll(active?: boolean): Promise<ClassRow[]> {
    return this.classesRepository.findAll(active);
  }

  async findOne(id: number): Promise<ClassRow> {
    const row = await this.classesRepository.findOne(id);
    if (!row) {
      throw new NotFoundException(`Class ${id} not found`);
    }
    return row;
  }

  create({ startsAt, endsAt, ...data }: CreateClassDto): Promise<ClassRow> {
    return this.classesRepository.create({
      ...data,
      startsAt: new Date(startsAt),
      endsAt: new Date(endsAt),
    });
  }

  async update(
    id: number,
    { startsAt, endsAt, ...data }: UpdateClassDto,
  ): Promise<ClassRow> {
    const row = await this.classesRepository.update(id, {
      ...data,
      startsAt: startsAt === undefined ? undefined : new Date(startsAt),
      endsAt: endsAt === undefined ? undefined : new Date(endsAt),
    });
    return row ?? this.findOne(id);
  }

  async updateStatus(id: number, active: boolean): Promise<ClassRow> {
    const row = await this.classesRepository.updateStatus(id, active);
    return row ?? this.findOne(id);
  }
}
