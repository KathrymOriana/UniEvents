module.exports = {
  testEnvironment: 'jsdom',
  setupFiles: ['<rootDir>/src/test/polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setupTests.js'],
  testMatch: ['<rootDir>/src/test/**/*.test.{js,jsx}'],
  collectCoverageFrom: ['src/components/**/*.jsx', 'src/pages/public/*.jsx', 'src/routes/*.jsx', 'src/utils/*.js'],
};
