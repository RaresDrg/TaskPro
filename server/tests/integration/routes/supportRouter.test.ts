import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { createError } from "../../../src/utils/index.js";
import { setupTestDatabase, loginTestUser } from "../../helpers/index.js";
import type * as Config from "../../../src/config/index.js";

const mocks = vi.hoisted(() => ({ sendEmail: vi.fn() }));

vi.mock("../../../src/config/index.js", async (importOriginal) => ({
  ...(await importOriginal<typeof Config>()),
  sendEmail: mocks.sendEmail,
}));

describe("supportRouter", () => {
  setupTestDatabase();

  describe("POST /api/support:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).post("/api/support").send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- responds with 400 for an invalid comment", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .post("/api/support")
        .set(authHeaders)
        .send({ comment: "short" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Comment must be at least 10 characters long",
      });
    });

    it("- responds with 502 when the email service fails", async () => {
      const { authHeaders } = await loginTestUser();
      mocks.sendEmail.mockRejectedValue(createError("BadGatewayError"));

      const response = await request(app)
        .post("/api/support")
        .set(authHeaders)
        .send({ comment: "I need help with my account" });

      expect(response.status).toBe(502);
      expect(response.body).toEqual({
        status: "failed",
        message: `We're experiencing issues with an external service. Please try again later`,
      });
    });

    it("- sends the support email and responds with 200", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .post("/api/support")
        .set(authHeaders)
        .send({ comment: "  I need help with my account  " });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: `Support request received — check your email (including spam folder) for details`,
      });
      expect(mocks.sendEmail).toHaveBeenCalledWith({
        user: { name: "Test User", email: "test@example.com" },
        type: "reach-support",
        comment: "I need help with my account",
      });
    });
  });
});
