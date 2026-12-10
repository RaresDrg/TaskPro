import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { setupTestDatabase } from "../../helpers/index.js";
import { envVariables } from "../../../src/config/index.js";

vi.mock(
  "../../../src/middlewares/rateLimitMiddleware.js",
  async (importOriginal) => importOriginal(),
);

describe("rateLimitMiddleware", () => {
  setupTestDatabase();

  describe("Excluded routes:", () => {
    it("- does not limit GET /", async () => {
      const ip = "203.0.113.21";
      for (let i = 0; i < 100; i++) {
        await request(app).get("/").set("X-Forwarded-For", ip);
      }
      const response = await request(app).get("/").set("X-Forwarded-For", ip);
      expect(response.status).toBe(302);
    });

    it("- does not limit GET /api-docs", async () => {
      const ip = "203.0.113.22";
      for (let i = 0; i < 100; i++) {
        await request(app).get("/api-docs").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .get("/api-docs")
        .set("X-Forwarded-For", ip);
      expect(response.status).not.toBe(429);
    });

    it("- does not limit GET /api-docs/ sub-routes", async () => {
      const ip = "203.0.113.24";
      for (let i = 0; i < 100; i++) {
        await request(app)
          .get("/api-docs/swagger-ui.css")
          .set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .get("/api-docs/swagger-ui.css")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(200);
    });

    it("- does not limit GET /health-check", async () => {
      const ip = "203.0.113.20";
      for (let i = 0; i < 100; i++) {
        await request(app).get("/health-check").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .get("/health-check")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(200);
    });

    it("- does not limit HEAD /health-check", async () => {
      const ip = "203.0.113.23";
      for (let i = 0; i < 100; i++) {
        await request(app).head("/health-check").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .head("/health-check")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(200);
    });
  });

  describe("Path normalization:", () => {
    it("- counts /api/auth/login/ and /api/auth/login together", async () => {
      const ip = "203.0.113.30";
      for (let i = 0; i < 5; i++) {
        await request(app).post("/api/auth/login").set("X-Forwarded-For", ip);
      }
      for (let i = 0; i < 5; i++) {
        await request(app).post("/api/auth/login/").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/auth/login")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
    });

    it("- counts /API/AUTH/LOGIN and /api/auth/login together", async () => {
      const ip = "203.0.113.31";
      for (let i = 0; i < 5; i++) {
        await request(app).post("/api/auth/login").set("X-Forwarded-For", ip);
      }
      for (let i = 0; i < 5; i++) {
        await request(app).post("/API/AUTH/LOGIN").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/auth/login")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
    });
  });

  describe("Route limits:", () => {
    it("- limits POST /api/auth/login to 10 requests per 15 minutes", async () => {
      const ip = "203.0.113.40";
      for (let i = 0; i < 10; i++) {
        await request(app).post("/api/auth/login").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/auth/login")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 15 minutes",
      });
    });

    it("- limits POST /api/auth/register to 5 requests per 10 minutes", async () => {
      const ip = "203.0.113.41";
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post("/api/auth/register")
          .set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/auth/register")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 10 minutes",
      });
    });

    it("- limits GET /api/auth/google/callback to 10 requests per 15 minutes", async () => {
      const ip = "203.0.113.42";
      for (let i = 0; i < 10; i++) {
        await request(app)
          .get("/api/auth/google/callback")
          .set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .get("/api/auth/google/callback")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        `${envVariables.CLIENT_URL}?googleAuthFailed=too-many-requests`,
      );
    });

    it("- limits POST /api/auth/forgot-password to 5 requests per 30 minutes", async () => {
      const ip = "203.0.113.43";
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post("/api/auth/forgot-password")
          .set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 30 minutes",
      });
    });

    it("- limits POST /api/support to 5 requests per 60 minutes", async () => {
      const ip = "203.0.113.44";
      for (let i = 0; i < 5; i++) {
        await request(app).post("/api/support").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .post("/api/support")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 60 minutes",
      });
    });

    it("- limits PATCH /api/users/profile to 10 requests per 10 minutes", async () => {
      const ip = "203.0.113.45";
      for (let i = 0; i < 10; i++) {
        await request(app)
          .patch("/api/users/profile")
          .set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .patch("/api/users/profile")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 10 minutes",
      });
    });

    it("- limits any other route to 100 requests per minute", async () => {
      const ip = "203.0.113.46";
      for (let i = 0; i < 100; i++) {
        await request(app).get("/api/boards").set("X-Forwarded-For", ip);
      }
      const response = await request(app)
        .get("/api/boards")
        .set("X-Forwarded-For", ip);
      expect(response.status).toBe(429);
      expect(response.body).toEqual({
        status: "failed",
        message: "Too many requests — try again in 1 minute",
      });
    });
  });
});
