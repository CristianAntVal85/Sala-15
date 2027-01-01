import { ApiProperty } from '@nestjs/swagger';
import type { Me, UserRole } from '@sala15/shared-types';

export class MeDto implements Me {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ type: String, nullable: true })
  name!: string | null;

  @ApiProperty({ enum: ['user', 'admin', 'creator'] })
  role!: UserRole;
}
