import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { StudentsModule } from './students/students.module.js';
import { ClassesModule } from './classes/classes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: resolve(import.meta.dirname, '../../../.env'),
    }),
    ScheduleModule.forRoot(),
    DatabaseModule,
    StudentsModule,
    ClassesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
