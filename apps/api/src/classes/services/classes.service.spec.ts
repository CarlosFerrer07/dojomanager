import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  classFixture,
  classInput,
} from '../../../test/fixtures/class.fixture.js';
import { ClassesRepository } from '../repositories/classes.repository.js';
import type { ClassRow } from '../types/classes.types.js';
import { ClassesService } from './classes.service.js';

function createRepositoryMock() {
  return {
    findAll: vi.fn<ClassesRepository['findAll']>(),
    findOne: vi.fn<ClassesRepository['findOne']>(),
    create: vi.fn<ClassesRepository['create']>(),
    update: vi.fn<ClassesRepository['update']>(),
    updateStatus: vi.fn<ClassesRepository['updateStatus']>(),
  };
}

describe('ClassesService', () => {
  let moduleFixture: TestingModule;
  let service: ClassesService;
  let repository: ReturnType<typeof createRepositoryMock>;
  let row: ClassRow;

  beforeEach(async () => {
    const response = classFixture();
    row = {
      ...response,
      startsAt: new Date(response.startsAt),
      endsAt: new Date(response.endsAt),
      createdAt: new Date(response.createdAt),
      updatedAt: new Date(response.updatedAt),
    };
    repository = createRepositoryMock();
    moduleFixture = await Test.createTestingModule({
      providers: [
        ClassesService,
        { provide: ClassesRepository, useValue: repository },
      ],
    }).compile();
    service = moduleFixture.get(ClassesService);
  });

  afterEach(async () => {
    await moduleFixture.close();
  });

  it('passes the inactive filter to the repository', async () => {
    const inactive = { ...row, active: false };
    repository.findAll.mockResolvedValueOnce([inactive]);

    const result = await service.findAll(false);

    expect(result).toEqual([inactive]);
    expect(repository.findAll).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('reports a missing class', async () => {
    repository.findOne.mockResolvedValueOnce(undefined);

    const result = service.findOne(99);

    await expect(result).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.findOne).toHaveBeenCalledExactlyOnceWith(99);
  });

  it('converts the creation dates to persistence dates', async () => {
    repository.create.mockResolvedValueOnce(row);

    const result = await service.create(classInput);

    expect(result).toEqual(row);
    expect(repository.create).toHaveBeenCalledExactlyOnceWith({
      ...classInput,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
    });
  });

  it('converts the supplied patch date and leaves the other date omitted', async () => {
    const endsAt = '2026-01-03T11:00:00.000Z';
    const updated = { ...row, endsAt: new Date(endsAt) };
    repository.update.mockResolvedValueOnce(updated);

    const result = await service.update(row.id, { endsAt });

    expect(result).toEqual(updated);
    expect(repository.update).toHaveBeenCalledExactlyOnceWith(row.id, {
      startsAt: undefined,
      endsAt: updated.endsAt,
    });
    expect(repository.findOne).not.toHaveBeenCalled();
  });

  it('returns the current row when the patch makes no changes', async () => {
    repository.update.mockResolvedValueOnce(undefined);
    repository.findOne.mockResolvedValueOnce(row);

    const result = await service.update(row.id, { capacity: row.capacity });

    expect(result).toBe(row);
    expect(repository.findOne).toHaveBeenCalledExactlyOnceWith(row.id);
  });

  it.each([true, false])(
    'returns the current row when active already equals %s',
    async (active) => {
      const current = { ...row, active };
      repository.updateStatus.mockResolvedValueOnce(undefined);
      repository.findOne.mockResolvedValueOnce(current);

      const result = await service.updateStatus(row.id, active);

      expect(result).toBe(current);
      expect(repository.updateStatus).toHaveBeenCalledExactlyOnceWith(
        row.id,
        active,
      );
      expect(repository.findOne).toHaveBeenCalledExactlyOnceWith(row.id);
    },
  );
});
