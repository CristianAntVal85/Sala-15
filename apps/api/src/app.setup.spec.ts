import {
  Controller,
  Get,
  INestApplication,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { configureApp } from './app.setup.js';
import { CursorQueryDto } from './common/cursor-query.dto.js';

// Exists only here: it returns the query as a real endpoint would receive it.
@Controller('probe')
class ProbeController {
  @Get()
  echo(@Query() query: CursorQueryDto): CursorQueryDto {
    return query;
  }

  @Get('missing')
  missing(): never {
    throw new NotFoundException('Film not found');
  }
}

describe('API conventions', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProbeController],
    }).compile();

    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const get = (path: string) =>
    request(app.getHttpServer()).get(`/api/v1/probe${path}`);

  it('asks for 20 items from the start by default', () => {
    return get('').expect(200).expect({ limit: 20 });
  });

  it('converts the limit to a number and keeps the cursor as it came', () => {
    return get('?limit=5&cursor=123')
      .expect(200)
      .expect({ limit: 5, cursor: '123' });
  });

  it('drops the parameters that the DTO does not declare', () => {
    return get('?unknown=1').expect(200).expect({ limit: 20 });
  });

  it.each(['1', '50'])('accepts limit=%s', (limit) => {
    return get(`?limit=${limit}`)
      .expect(200)
      .expect({ limit: Number(limit) });
  });

  it.each(['0', '51', '1.5', 'abc'])('rejects limit=%s', async (limit) => {
    const response = await get(`?limit=${limit}`).expect(400);

    expect(response.body.fieldErrors).toHaveProperty('limit');
  });

  it('explains a validation error field by field', () => {
    return get('?limit=0&cursor=a&cursor=b')
      .expect(400)
      .expect({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        fieldErrors: {
          cursor: ['cursor must be a string'],
          limit: ['limit must not be less than 1'],
        },
      });
  });

  it('keeps the same shape, without fieldErrors, in the other errors', () => {
    return get('/missing').expect(404).expect({
      statusCode: 404,
      error: 'Not Found',
      message: 'Film not found',
    });
  });
});
