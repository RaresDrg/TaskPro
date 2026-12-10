import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import User from "../../../src/models/User.js";
import {
  createError,
  handleValidationSession,
} from "../../../src/utils/index.js";
import {
  setupTestDatabase,
  createTestUser,
  loginTestUser,
} from "../../helpers/index.js";
import type * as Config from "../../../src/config/index.js";

const mocks = vi.hoisted(() => ({ sendEmail: vi.fn() }));

vi.mock("../../../src/config/index.js", async (importOriginal) => ({
  ...(await importOriginal<typeof Config>()),
  sendEmail: mocks.sendEmail,
}));

describe("authRouter", () => {
  setupTestDatabase();

  describe("POST /api/auth/register:", () => {
    it.each([
      ["name", { name: "ab" }, "Name must be at least 3 characters long"],
      ["email", { email: "invalid@" }, "Email has an invalid format"],
      [
        "password",
        { password: "password" },
        "Password must include an uppercase, a lowercase and a digit",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, invalid, message) => {
        const response = await request(app)
          .post("/api/auth/register")
          .send({
            name: "Test User",
            email: "test@example.com",
            password: "Password123!",
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 409 when the email is already in use", async () => {
      await createTestUser();

      const response = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Email address is already in use by another account",
      });
    });

    it("- creates a user, starts a session and responds with 201", async () => {
      const response = await request(app).post("/api/auth/register").send({
        name: "Test User",
        email: "test@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        status: "success",
        message: "User created successfully",
        data: {
          authMethod: "local",
          theme: "violet",
          name: "Test User",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("accessToken="),
          expect.stringContaining("refreshToken="),
        ]),
      );
      expect(response.headers["session-id"]).toBeDefined();
    });
  });

  describe("POST /api/auth/login:", () => {
    it.each([
      ["email", { email: "invalid@" }, "Email has an invalid format"],
      ["password", { password: undefined }, "Password is required"],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, invalid, message) => {
        const response = await request(app)
          .post("/api/auth/login")
          .send({
            email: "test@example.com",
            password: "Password123!",
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when there is no account with that email", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "missing@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "There is no account associated with this email address",
      });
    });

    it("- responds with 403 when the account is managed through Google", async () => {
      await User.create({
        authMethod: "google",
        name: "Google User",
        email: "test@example.com",
      });

      const response = await request(app).post("/api/auth/login").send({
        email: "test@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        status: "failed",
        message: `The account associated with this email address is managed through Google, so please authenticate using Google sign-in`,
      });
    });

    it("- responds with 400 when the password is wrong", async () => {
      await createTestUser();

      const response = await request(app).post("/api/auth/login").send({
        email: "test@example.com",
        password: "WrongPassword123!",
      });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Password is wrong",
      });
    });

    it("- logs the user in, starts a session and responds with 200", async () => {
      await createTestUser();

      const response = await request(app).post("/api/auth/login").send({
        email: "test@example.com",
        password: "Password123!",
      });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Logged in successfully",
        data: {
          authMethod: "local",
          theme: "violet",
          name: "Test User",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("accessToken="),
          expect.stringContaining("refreshToken="),
        ]),
      );
      expect(response.headers["session-id"]).toBeDefined();
    });
  });

  describe("DELETE /api/auth/logout:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).delete("/api/auth/logout");
      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- logs the user out and invalidates the session", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .delete("/api/auth/logout")
        .set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Logged out successfully",
      });

      const reused = await request(app)
        .delete("/api/auth/logout")
        .set(authHeaders);
      expect(reused.status).toBe(401);
    });
  });

  describe("POST /api/auth/forgot-password:", () => {
    it("- responds with 400 for an invalid email", async () => {
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "invalid@" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Email has an invalid format",
      });
    });

    it("- responds with 404 when there is no account with that email", async () => {
      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "missing@example.com" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "There is no account associated with this email address",
      });
    });

    it("- responds with 403 when the account is managed through Google", async () => {
      await User.create({
        authMethod: "google",
        name: "Google User",
        email: "test@example.com",
      });

      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "test@example.com" });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        status: "failed",
        message: `Password reset is not supported. The account associated with this email address is managed through Google sign-in`,
      });
    });

    it("- responds with 502 when the email service fails", async () => {
      await createTestUser();
      mocks.sendEmail.mockRejectedValue(createError("BadGatewayError"));

      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "test@example.com" });

      expect(response.status).toBe(502);
      expect(response.body).toEqual({
        status: "failed",
        message: `We're experiencing issues with an external service. Please try again later`,
      });
    });

    it("- sends a reset email and responds with 200", async () => {
      await createTestUser();

      const response = await request(app)
        .post("/api/auth/forgot-password")
        .send({ email: "test@example.com" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: `Request received — check your email (including spam folder) for further instructions`,
      });
      expect(mocks.sendEmail).toHaveBeenCalledWith({
        user: { name: "Test User", email: "test@example.com" },
        type: "reset-password",
        validationToken: expect.any(String),
      });
    });
  });

  describe("PATCH /api/auth/update-password:", () => {
    it("- responds with 400 when the validation token is missing", async () => {
      const response = await request(app)
        .patch("/api/auth/update-password")
        .send({ password: "NewPassword123!" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Validation Token is required",
      });
    });

    it("- responds with 404 when the validation token is invalid or expired", async () => {
      const response = await request(app)
        .patch("/api/auth/update-password")
        .send({
          validationToken: "invalid-token",
          password: "NewPassword123!",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "The provided validation token is invalid or has expired",
      });
    });

    it("- responds with 403 when the account is managed through Google", async () => {
      const user = await User.create({
        authMethod: "google",
        name: "Google User",
        email: "test@example.com",
      });
      const validationToken = await handleValidationSession(user._id);

      const response = await request(app)
        .patch("/api/auth/update-password")
        .send({ validationToken, password: "NewPassword123!" });

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        status: "failed",
        message: `Password reset is not supported. The account associated with this email address is managed through Google sign-in`,
      });
    });

    it("- responds with 400 for an invalid password", async () => {
      const user = await createTestUser();
      const validationToken = await handleValidationSession(user._id);

      const response = await request(app)
        .patch("/api/auth/update-password")
        .send({ validationToken, password: "password" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Password must include an uppercase, a lowercase and a digit",
      });
    });

    it("- changes the password, starts a session and responds with 200", async () => {
      const user = await createTestUser();
      const validationToken = await handleValidationSession(user._id);

      const response = await request(app)
        .patch("/api/auth/update-password")
        .send({ validationToken, password: "NewPassword123!" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Password changed successfully",
        data: {
          authMethod: "local",
          theme: "violet",
          name: "Test User",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("accessToken="),
          expect.stringContaining("refreshToken="),
        ]),
      );
      expect(response.headers["session-id"]).toBeDefined();

      const login = await request(app).post("/api/auth/login").send({
        email: "test@example.com",
        password: "NewPassword123!",
      });
      expect(login.status).toBe(200);
    });
  });

  describe("GET /api/auth/google:", () => {
    it("- redirects to the Google sign-in page", async () => {
      const response = await request(app).get("/api/auth/google");
      expect(response.status).toBe(302);
      expect(response.headers.location).toContain("accounts.google.com");
    });
  });

  describe("POST /api/auth/google/finalize:", () => {
    it("- responds with 400 when the validation token is missing", async () => {
      const response = await request(app)
        .post("/api/auth/google/finalize")
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Validation Token is required",
      });
    });

    it("- logs the Google user in, starts a session and responds with 200", async () => {
      const user = await User.create({
        authMethod: "google",
        name: "Google User",
        email: "test@example.com",
      });
      const validationToken = await handleValidationSession(user._id);

      const response = await request(app)
        .post("/api/auth/google/finalize")
        .send({ validationToken });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Logged in successfully",
        data: {
          authMethod: "google",
          theme: "violet",
          name: "Google User",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
      expect(response.headers["set-cookie"]).toEqual(
        expect.arrayContaining([
          expect.stringContaining("accessToken="),
          expect.stringContaining("refreshToken="),
        ]),
      );
      expect(response.headers["session-id"]).toBeDefined();
    });
  });
});
