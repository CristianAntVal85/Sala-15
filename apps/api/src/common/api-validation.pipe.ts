import {
  BadRequestException,
  Injectable,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@sala15/shared-types';

// Nest puts the list of messages in "message". Here "message" is always a string,
// and the detail of each field goes in "fieldErrors".
@Injectable()
export class ApiValidationPipe extends ValidationPipe {
  constructor() {
    super({
      // Turns the plain input into an instance of the DTO, with its types and defaults.
      transform: true,
      // Drops the properties that the DTO does not declare.
      whitelist: true,
    });
  }

  override createExceptionFactory() {
    return (errors: ValidationError[] = []) => {
      const body: ApiErrorResponse = {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        fieldErrors: this.groupValidationErrors(errors),
      };
      return new BadRequestException(body);
    };
  }
}
