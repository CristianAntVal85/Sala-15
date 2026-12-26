import { ServiceUnavailableException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { HealthController } from './health.controller.js';

const controllerWith = (query: () => Promise<unknown>) =>
  new HealthController({ $queryRaw: query } as unknown as PrismaService);

describe('HealthController', () => {
  it('reports status ok when the database answers', async () => {
    const controller = controllerWith(() => Promise.resolve([1]));

    await expect(controller.check()).resolves.toEqual({ status: 'ok' });
  });

  it('answers 503 when the database does not respond', async () => {
    const controller = controllerWith(() =>
      Promise.reject(new Error('connection refused')),
    );

    await expect(controller.check()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
