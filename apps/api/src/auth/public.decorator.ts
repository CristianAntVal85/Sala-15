import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

// Every route asks for a token unless it carries this mark.
export const Public = () => SetMetadata(IS_PUBLIC, true);
