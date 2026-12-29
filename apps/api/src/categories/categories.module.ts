import { Module } from '@nestjs/common';
import { LocalesModule } from '../locales/locales.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CategoriesController } from './categories.controller.js';

@Module({
  imports: [PrismaModule, LocalesModule],
  controllers: [CategoriesController],
})
export class CategoriesModule {}
