// Dependency-free plain object export (matches root vitest.config.mjs pattern).
export default {
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
    globals: true,
  },
};