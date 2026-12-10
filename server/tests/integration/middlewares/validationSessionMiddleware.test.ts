import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { handleValidationSession } from "../../../src/utils/index.js";
import { setupTestDatabase, createTestUser } from "../../helpers/index.js";

describe("validationSessionMiddleware", () => {
  setupTestDatabase();

  describe("Single-use token:", () => {
    it("- invalidates the validation token after it is used", async () => {
      const user = await createTestUser();
      const validationToken = await handleValidationSession(user._id);

      const first = await request(app)
        .patch("/api/auth/update-password")
        .send({ validationToken, password: "NewPassword123!" });
      expect(first.status).toBe(200);

      const reused = await request(app)
        .patch("/api/auth/update-password")
        .send({ validationToken, password: "AnotherPassword123!" });

      expect(reused.status).toBe(404);
      expect(reused.body).toEqual({
        status: "failed",
        message: "The provided validation token is invalid or has expired",
      });
    });
  });
});
