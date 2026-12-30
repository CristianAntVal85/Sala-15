import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { ApiErrorResponse } from '@sala15/shared-types';

export class ApiErrorDto implements ApiErrorResponse {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Validation failed' })
  message: string;

  @ApiPropertyOptional({ example: 'Bad Request' })
  error?: string;

  @ApiPropertyOptional({
    description: 'Only in validation errors: the messages of each field',
    type: 'object',
    additionalProperties: { type: 'array', items: { type: 'string' } },
    example: { limit: ['limit must not be less than 1'] },
  })
  fieldErrors?: Record<string, string[]>;
}
