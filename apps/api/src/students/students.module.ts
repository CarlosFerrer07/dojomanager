import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { StudentsController } from './controllers/students.controller.js';
import { StudentsRepository } from './repositories/students.repository.js';
import { StudentsService } from './services/students.service.js';

@Module({
  imports: [DatabaseModule],
  controllers: [StudentsController],
  providers: [StudentsService, StudentsRepository],
})
export class StudentsModule {}
