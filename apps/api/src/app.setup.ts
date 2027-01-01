import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ApiValidationPipe } from './common/api-validation.pipe.js';

export const API_PREFIX = 'api/v1';
export const DOCS_PATH = 'api/docs';

// Shared by main.ts and the integration tests so both run the same configuration.
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(new ApiValidationPipe());

  const config = new DocumentBuilder()
    .setTitle('Sala 15 API')
    .setDescription('REST API of the Sala 15 short film platform')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth('refresh_token')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(DOCS_PATH, app, document);
}
