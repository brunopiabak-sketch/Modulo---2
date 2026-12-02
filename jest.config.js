module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/integration/'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/config/migrate.js',
    '!src/config/seed.js',
    '!src/config/sql-runner.js',
    '!src/scripts/**',
  ],
  coverageThreshold: {
    global: {
      lines: 20,
      statements: 20,
    },
  },
};
