import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentsService } from '../services/students.service.js';
import { StudentsCleanupJob } from './students-cleanup.job.js';

describe('StudentsCleanupJob', () => {
  let moduleFixture: TestingModule;

  async function setup(enabled?: string) {
    const archive = vi.fn<StudentsService['archiveInactiveStudents']>();
    moduleFixture = await Test.createTestingModule({
      providers: [
        StudentsCleanupJob,
        {
          provide: ConfigService,
          useValue: { get: vi.fn().mockReturnValue(enabled) },
        },
        {
          provide: StudentsService,
          useValue: { archiveInactiveStudents: archive },
        },
      ],
    }).compile();
    return { job: moduleFixture.get(StudentsCleanupJob), archive };
  }

  afterEach(async () => {
    vi.restoreAllMocks();
    await moduleFixture?.close();
  });

  it.each([undefined, 'false', '1'])(
    'skips cleanup when the flag is %s',
    async (enabled) => {
      const { job, archive } = await setup(enabled);

      await job.run();

      expect(archive).not.toHaveBeenCalled();
    },
  );

  it.each([0, 3])('logs the affected count of %i', async (count) => {
    const { job, archive } = await setup('true');
    archive.mockResolvedValue(count);
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});

    await job.run();

    expect(archive).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledExactlyOnceWith(`Archived ${count} students`);
  });

  it('logs a generic error without including database error details', async () => {
    const { job, archive } = await setup('true');
    archive.mockRejectedValue(new Error('alex@example.com'));
    const error = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});

    await job.run();

    expect(error).toHaveBeenCalledExactlyOnceWith(
      'Failed to archive inactive students',
    );
  });
});
