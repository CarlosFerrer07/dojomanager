import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { ClassesController } from './controllers/classes.controller.js';
import { ClassesRepository } from './repositories/classes.repository.js';
import { ClassesService } from './services/classes.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [ClassesController],
  providers: [ClassesService, ClassesRepository],
})
export class ClassesModule {}
