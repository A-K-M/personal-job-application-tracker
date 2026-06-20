import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    fileParallelism: false,
    env: {
      // Tests run against a throwaway SQLite file, never dev.db.
      DATABASE_URL: 'file:./test.db',
    },
    setupFiles: ['./test/setup.ts'],
  },
});
