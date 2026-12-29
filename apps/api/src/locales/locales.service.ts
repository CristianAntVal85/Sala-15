import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { resolveLocale } from './resolve-locale.js';

@Injectable()
export class LocalesService {
  constructor(private readonly prisma: PrismaService) {}

  async resolve(acceptLanguage: string | undefined): Promise<string> {
    const active = await this.prisma.locale.findMany({
      where: { active: true },
      select: { code: true },
    });

    return resolveLocale(
      acceptLanguage,
      active.map(({ code }) => code),
    );
  }
}
