import { Controller, Get, Inject } from '@nestjs/common';
import type { ClassesResponseDto } from '@dojomanager/contracts/classes';
import { toClassResponseDto } from '../mappers/classes.mapper.js';
import { ClassesService } from '../services/classes.service.js';

@Controller('classes')
export class ClassesController {
  constructor(
    @Inject(ClassesService)
    private readonly classesService: ClassesService,
  ) {}

  @Get()
  async findAll(): Promise<ClassesResponseDto> {
    const classes = await this.classesService.findAll();

    return classes.map(toClassResponseDto);
  }
}
