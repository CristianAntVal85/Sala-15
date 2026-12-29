import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { LocalesController } from './locales.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [LocalesController],
})
export class LocalesModule {}
