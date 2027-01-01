import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import type { LoginResponse } from '@sala15/shared-types';

export class LoginDto {
  @ApiProperty({ example: 'admin@example.com' })
  // Emails are stored trimmed and in lowercase.
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  // Hashing costs time on purpose: do not let a huge input multiply it.
  @MaxLength(1024)
  password: string;
}

export class LoginResponseDto implements LoginResponse {
  @ApiProperty({ description: 'JWT valid for 15 minutes' })
  accessToken: string;
}
