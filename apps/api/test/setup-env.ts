import { inject } from 'vitest';

// Set before any test imports AppModule, which validates the environment.
process.env.DATABASE_URL = inject('databaseUrl');
