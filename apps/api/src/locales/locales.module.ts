import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { LocalesController } from './locales.controller.js';
import { LocalesService } from './locales.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [LocalesController],
  providers: [LocalesService],
  exports: [LocalesService],
})
export class LocalesModule {}
