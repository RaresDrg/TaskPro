import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { createError } from "../../../src/utils/index.js";
import { PROFILE_PHOTO_MAX_SIZE } from "../../../src/constants/index.js";
import {
  setupTestDatabase,
  createTestUser,
  loginTestUser,
  loginGoogleTestUser,
} from "../../helpers/index.js";
import type * as Utils from "../../../src/utils/index.js";

const mocks = vi.hoisted(() => ({ uploadProfilePhoto: vi.fn() }));

vi.mock("../../../src/utils/index.js", async (importOriginal) => ({
  ...(await importOriginal<typeof Utils>()),
  uploadProfilePhoto: mocks.uploadProfilePhoto,
}));

describe("userRouter", () => {
  setupTestDatabase();

  describe("PATCH /api/users/theme:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).patch("/api/users/theme").send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- responds with 400 for an invalid theme", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch("/api/users/theme")
        .set(authHeaders)
        .send({ theme: "invalid" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: "Theme must be one of: light, dark, violet",
      });
    });

    it("- changes the theme and responds with 200", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch("/api/users/theme")
        .set(authHeaders)
        .send({ theme: "dark" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Theme changed successfully",
        data: {
          authMethod: "local",
          theme: "dark",
          name: "Test User",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
    });
  });

  describe("PATCH /api/users/profile:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).patch("/api/users/profile");

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- responds with 403 when a Google account tries to change its email", async () => {
      const { authHeaders } = await loginGoogleTestUser();

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field("name", "Google User")
        .field("email", "new@example.com");

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        status: "failed",
        message: `Email cannot be changed. The account is managed through Google sign-in`,
      });
    });

    it.each([
      ["name", { name: "ab" }, "Name must be at least 3 characters long"],
      ["email", { email: "invalid@" }, "Email has an invalid format"],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .patch("/api/users/profile")
          .set(authHeaders)
          .field({ name: "Test User", email: "new@example.com", ...invalid });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 409 when the email is already in use", async () => {
      const { authHeaders } = await loginTestUser();
      await createTestUser({ email: "other@example.com" });

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "Test User", email: "other@example.com" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Email address is already in use by another account",
      });
    });

    it("- responds with 400 when the profile photo is not a supported image", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "Test User", email: "test@example.com" })
        .attach("profilePhoto", Buffer.from("not an image"), {
          filename: "file.txt",
          contentType: "text/plain",
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: `Profile photo must be an image. Supported formats: JPEG, PNG, or WebP`,
      });
    });

    it("- responds with 400 when the profile photo is too large", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "Test User", email: "test@example.com" })
        .attach("profilePhoto", Buffer.alloc(PROFILE_PHOTO_MAX_SIZE + 1), {
          filename: "photo.png",
          contentType: "image/png",
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: `Profile photo must be smaller than ${PROFILE_PHOTO_MAX_SIZE / 1_000_000} MB`,
      });
    });

    it("- responds with 502 when the photo upload fails", async () => {
      const { authHeaders } = await loginTestUser();
      mocks.uploadProfilePhoto.mockRejectedValue(
        createError("BadGatewayError"),
      );

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "Test User", email: "test@example.com" })
        .attach("profilePhoto", Buffer.from("fake image"), {
          filename: "photo.png",
          contentType: "image/png",
        });

      expect(response.status).toBe(502);
      expect(response.body).toEqual({
        status: "failed",
        message: `We're experiencing issues with an external service. Please try again later`,
      });
    });

    it("- updates only the name of a Google account and responds with 200", async () => {
      const { authHeaders } = await loginGoogleTestUser();

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field("name", "  New Name  ");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "User profile updated successfully",
        data: {
          authMethod: "google",
          theme: "violet",
          name: "New Name",
          email: "test@example.com",
          profilePhotoID: null,
        },
      });
    });

    it("- updates the name and email and responds with 200", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "  New Name  ", email: "new@example.com" });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "User profile updated successfully",
        data: {
          authMethod: "local",
          theme: "violet",
          name: "New Name",
          email: "new@example.com",
          profilePhotoID: null,
        },
      });
      expect(mocks.uploadProfilePhoto).not.toHaveBeenCalled();
    });

    it("- uploads the profile photo and responds with 200", async () => {
      const { authHeaders } = await loginTestUser();
      mocks.uploadProfilePhoto.mockResolvedValue("photo-id-123");

      const response = await request(app)
        .patch("/api/users/profile")
        .set(authHeaders)
        .field({ name: "Test User", email: "test@example.com" })
        .attach("profilePhoto", Buffer.from("fake image"), {
          filename: "photo.png",
          contentType: "image/png",
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "User profile updated successfully",
        data: {
          authMethod: "local",
          theme: "violet",
          name: "Test User",
          email: "test@example.com",
          profilePhotoID: "photo-id-123",
        },
      });
      expect(mocks.uploadProfilePhoto).toHaveBeenCalledWith({
        source: { file: expect.objectContaining({ mimetype: "image/png" }) },
        user: { _id: expect.anything(), name: "Test User" },
      });
    });
  });
});
