import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    mockReset: true,
    restoreMocks: true,
    env: {
      CLIENT_URL: "http://localhost:5173",
      SERVER_URL: "http://localhost:3000",
      DB_URI: "mongodb://localhost:27017/taskpro-test",
      GOOGLE_CLIENT_ID: "test-google-client-id",
      GOOGLE_CLIENT_SECRET: "test-google-client-secret",
      SALT_ROUNDS: "4",
      RANDOM_BYTES_LENGTH: "20",
      COOKIE_PARSER_SECRET: "test-cookie-secret",
      BREVO_API_KEY: "test-brevo-key",
      CLOUDINARY_URL: "cloudinary://key:secret@test-cloud",
    },
    include: ["tests/**/*.test.ts"],
    setupFiles: ["tests/setup.ts"],
  },
});
