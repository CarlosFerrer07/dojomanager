import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { StudentsService } from '../services/students.service.js';

@Injectable()
export class StudentsCleanupJob {
  private readonly logger = new Logger(StudentsCleanupJob.name);

  constructor(
    @Inject(ConfigService) private readonly config: ConfigService,
    @Inject(StudentsService) private readonly studentsService: StudentsService,
  ) {}

  @Cron('0 0 3 * * *', { timeZone: 'UTC', waitForCompletion: true })
  async run(): Promise<void> {
    if (this.config.get<string>('STUDENTS_CLEANUP_ENABLED') !== 'true') {
      return;
    }

    try {
      const count = await this.studentsService.archiveInactiveStudents();
      this.logger.log(`Archived ${count} students`);
    } catch {
      this.logger.error('Failed to archive inactive students');
    }
  }
}
