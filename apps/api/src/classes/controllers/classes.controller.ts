import {
  classIdSchema,
  classesQuerySchema,
  createClassSchema,
  updateClassSchema,
} from '@dojomanager/contracts/classes';
import type {
  ClassId,
  ClassResponseDto,
  ClassesQueryDto,
  ClassesResponseDto,
  CreateClassDto,
  UpdateClassDto,
} from '@dojomanager/contracts/classes';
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
import { toClassResponseDto } from '../mappers/classes.mapper.js';
import { ClassesService } from '../services/classes.service.js';

@Controller('classes')
@UsePipes(StandardSchemaValidationPipe)
export class ClassesController {
  constructor(
    @Inject(ClassesService)
    private readonly classesService: ClassesService,
  ) {}

  @Get()
  async findAll(
    @Query({ schema: classesQuerySchema }) query: ClassesQueryDto,
  ): Promise<ClassesResponseDto> {
    const classes = await this.classesService.findAll(query.active);

    return classes.map(toClassResponseDto);
  }

  @Get(':id')
  async findOne(
    @Param('id', { schema: classIdSchema }) id: ClassId,
  ): Promise<ClassResponseDto> {
    return toClassResponseDto(await this.classesService.findOne(id));
  }

  @Post()
  async create(
    @Body({ schema: createClassSchema }) body: CreateClassDto,
  ): Promise<ClassResponseDto> {
    return toClassResponseDto(await this.classesService.create(body));
  }

  @Patch(':id')
  async update(
    @Param('id', { schema: classIdSchema }) id: ClassId,
    @Body({ schema: updateClassSchema }) body: UpdateClassDto,
  ): Promise<ClassResponseDto> {
    return toClassResponseDto(await this.classesService.update(id, body));
  }

  @Patch(':id/deactivate')
  async deactivate(
    @Param('id', { schema: classIdSchema }) id: ClassId,
  ): Promise<ClassResponseDto> {
    return toClassResponseDto(
      await this.classesService.updateStatus(id, false),
    );
  }

  @Patch(':id/activate')
  async activate(
    @Param('id', { schema: classIdSchema }) id: ClassId,
  ): Promise<ClassResponseDto> {
    return toClassResponseDto(await this.classesService.updateStatus(id, true));
  }
}
