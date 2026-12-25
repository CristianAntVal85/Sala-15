import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Never connected: PrismaService is replaced until task 0.4.4 adds a real database.
    env: { DATABASE_URL: 'postgresql://test:test@localhost:5433/test' },
  },
});
