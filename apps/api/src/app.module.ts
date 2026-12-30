import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CategoriesModule } from './categories/categories.module.js';
import { validateEnv } from './config/env.validation.js';
import { DirectorsModule } from './directors/directors.module.js';
import { FilmsModule } from './films/films.module.js';
import { GenresModule } from './genres/genres.module.js';
import { HealthModule } from './health/health.module.js';
import { LocalesModule } from './locales/locales.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    HealthModule,
    LocalesModule,
    CategoriesModule,
    GenresModule,
    FilmsModule,
    DirectorsModule,
  ],
})
export class AppModule {}
