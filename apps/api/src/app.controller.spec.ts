import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;
  let moduleFixture: TestingModule;

  beforeEach(async () => {
    moduleFixture = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = moduleFixture.get(AppController);
  });

  afterEach(async () => {
    await moduleFixture.close();
  });

  describe('getHello', () => {
    it('returns the default greeting', () => {
      const greeting = appController.getHello();

      expect(greeting).toBe('Hello World!');
    });
  });
});
