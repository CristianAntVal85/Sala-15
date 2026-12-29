import { Module } from '@nestjs/common';
import { LocalesModule } from '../locales/locales.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { GenresController } from './genres.controller.js';

@Module({
  imports: [PrismaModule, LocalesModule],
  controllers: [GenresController],
})
export class GenresModule {}
