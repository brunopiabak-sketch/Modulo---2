module.exports = {
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/tests/integration/'],
  collectCoverageFrom: ['src/**/*.js', '!src/server.js', '!src/config/migrate.js'],
  coverageThreshold: {
    global: {
      lines: 20,
      statements: 20,
    },
  },
};
