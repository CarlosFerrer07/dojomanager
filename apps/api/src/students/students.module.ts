import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module.js';
import { StudentsController } from './controllers/students.controller.js';
import { StudentsCleanupJob } from './jobs/students-cleanup.job.js';
import { StudentsRepository } from './repositories/students.repository.js';
import { StudentsService } from './services/students.service.js';

@Module({
  imports: [ConfigModule, DatabaseModule],
  controllers: [StudentsController],
  providers: [StudentsService, StudentsRepository, StudentsCleanupJob],
})
export class StudentsModule {}
