import { Module } from '@nestjs/common';
import { FilmsModule } from '../films/films.module.js';
import { LocalesModule } from '../locales/locales.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { DirectorsController } from './directors.controller.js';

@Module({
  imports: [PrismaModule, LocalesModule, FilmsModule],
  controllers: [DirectorsController],
})
export class DirectorsModule {}
