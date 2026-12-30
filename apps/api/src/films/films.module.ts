import { Module } from '@nestjs/common';
import { LocalesModule } from '../locales/locales.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { FilmsController } from './films.controller.js';
import { FilmsService } from './films.service.js';
import { HomeController } from './home.controller.js';

@Module({
  imports: [PrismaModule, LocalesModule],
  controllers: [FilmsController, HomeController],
  providers: [FilmsService],
  exports: [FilmsService],
})
export class FilmsModule {}
