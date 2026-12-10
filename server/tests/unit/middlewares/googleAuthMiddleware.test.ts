import { describe, it, expect, vi } from "vitest";
import { Types } from "mongoose";
import { createMockRequest, createMockResponse } from "../../helpers/index.js";
import { envVariables } from "../../../src/config/index.js";
import googleAuthMiddleware from "../../../src/middlewares/googleAuthMiddleware.js";

const captured = vi.hoisted(() => ({
  verify: undefined as
    | undefined
    | ((
        accessToken: string,
        refreshToken: string,
        profile: unknown,
        done: (error: unknown, user?: unknown) => void,
      ) => Promise<void>),
}));
const mockPassport = vi.hoisted(() => ({
  use: vi.fn(),
  authenticate: vi.fn(),
}));
const mockUserService = vi.hoisted(() => ({
  findUser: vi.fn(),
  addUser: vi.fn(),
}));
const mockUploadProfilePhoto = vi.hoisted(() => vi.fn());
const mockHandleValidationSession = vi.hoisted(() => vi.fn());
const mockReportError = vi.hoisted(() => vi.fn());

vi.mock("passport-google-oauth20", () => ({
  Strategy: class {
    name = "google";
    constructor(_options: unknown, verify: typeof captured.verify) {
      captured.verify = verify;
    }
  },
}));
vi.mock("passport", () => ({ default: mockPassport }));
vi.mock("../../../src/services/index.js", () => ({
  userService: mockUserService,
}));
vi.mock("../../../src/utils/index.js", () => ({
  uploadProfilePhoto: mockUploadProfilePhoto,
  handleValidationSession: mockHandleValidationSession,
  reportError: mockReportError,
}));

describe("googleAuthMiddleware", () => {
  describe("Google strategy:", () => {
    it("- rejects a profile without an email", async () => {
      const done = vi.fn();

      await captured.verify!(
        "access-token",
        "refresh-token",
        { displayName: "Test User" },
        done,
      );

      expect(mockUserService.findUser).not.toHaveBeenCalled();
      expect(done).toHaveBeenCalledWith(
        new Error("Google profile has no email associated"),
      );
    });

    it("- returns the existing user without creating a new one", async () => {
      const done = vi.fn();
      const existingUser = { _id: "existing-user-id" };

      mockUserService.findUser.mockResolvedValue(existingUser);

      await captured.verify!(
        "access-token",
        "refresh-token",
        {
          displayName: "Test User",
          emails: [{ value: "test@example.com" }],
        },
        done,
      );

      expect(mockUserService.findUser).toHaveBeenCalledWith({
        email: "test@example.com",
      });
      expect(mockUserService.addUser).not.toHaveBeenCalled();
      expect(done).toHaveBeenCalledWith(null, existingUser);
    });

    it("- creates a new user without a profile photo", async () => {
      const done = vi.fn();
      const newUser = { _id: "new-user-id" };

      mockUserService.findUser.mockResolvedValue(null);
      mockUserService.addUser.mockResolvedValue(newUser);

      await captured.verify!(
        "access-token",
        "refresh-token",
        {
          displayName: "Test User",
          emails: [{ value: "test@example.com" }],
        },
        done,
      );

      expect(mockUploadProfilePhoto).not.toHaveBeenCalled();
      expect(mockUserService.addUser).toHaveBeenCalledWith({
        authMethod: "google",
        name: "Test User",
        email: "test@example.com",
      });
      expect(done).toHaveBeenCalledWith(null, newUser);
    });

    it("- creates a new user with the profile photo uploaded under the same _id", async () => {
      const done = vi.fn();
      const newUser = { _id: "new-user-id" };
      const photoUrl = "https://example.com/photo.jpg";

      mockUserService.findUser.mockResolvedValue(null);
      mockUploadProfilePhoto.mockResolvedValue("profile-photo-id");
      mockUserService.addUser.mockResolvedValue(newUser);

      await captured.verify!(
        "access-token",
        "refresh-token",
        {
          displayName: "Test User",
          emails: [{ value: "test@example.com" }],
          photos: [{ value: photoUrl }],
        },
        done,
      );

      const uploadedUserId = mockUploadProfilePhoto.mock.calls[0][0].user._id;

      expect(mockUploadProfilePhoto).toHaveBeenCalledWith({
        source: { url: photoUrl },
        user: { _id: uploadedUserId, name: "Test User" },
      });
      expect(mockUserService.addUser).toHaveBeenCalledWith({
        authMethod: "google",
        name: "Test User",
        email: "test@example.com",
        profilePhotoID: "profile-photo-id",
        _id: uploadedUserId,
      });
      expect(done).toHaveBeenCalledWith(null, newUser);
    });
  });

  describe("handleCallback:", () => {
    it("- redirects to the client with the validation token on success", async () => {
      const user = { _id: new Types.ObjectId() };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();
      let authCallback:
        ((error: unknown, user?: unknown) => Promise<void>) | undefined;

      mockPassport.authenticate.mockImplementation(
        (_strategy, _options, callback) => {
          authCallback = callback;
          return vi.fn();
        },
      );
      mockHandleValidationSession.mockResolvedValue("validation-token-value");

      googleAuthMiddleware.handleCallback(req, res, next);
      await authCallback!(null, user);

      expect(mockHandleValidationSession).toHaveBeenCalledWith(user._id);
      expect(res.redirect).toHaveBeenCalledWith(
        `${envVariables.CLIENT_URL}?googleAuthSuccess=validation-token-value`,
      );
    });

    it("- reports the error and redirects to the client on authentication failure", async () => {
      const authError = new Error("Authentication failed");
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();
      let authCallback:
        ((error: unknown, user?: unknown) => Promise<void>) | undefined;

      mockPassport.authenticate.mockImplementation(
        (_strategy, _options, callback) => {
          authCallback = callback;
          return vi.fn();
        },
      );

      googleAuthMiddleware.handleCallback(req, res, next);
      await authCallback!(authError, undefined);

      expect(mockHandleValidationSession).not.toHaveBeenCalled();
      expect(mockReportError).toHaveBeenCalledWith(
        authError,
        "❌ [Google] Auth failed",
      );
      expect(res.redirect).toHaveBeenCalledWith(
        `${envVariables.CLIENT_URL}?googleAuthFailed=invalid-authentication`,
      );
    });

    it("- reports a missing user and redirects to the client when no user is returned", async () => {
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();
      let authCallback:
        ((error: unknown, user?: unknown) => Promise<void>) | undefined;

      mockPassport.authenticate.mockImplementation(
        (_strategy, _options, callback) => {
          authCallback = callback;
          return vi.fn();
        },
      );

      googleAuthMiddleware.handleCallback(req, res, next);
      await authCallback!(null, false);

      expect(mockHandleValidationSession).not.toHaveBeenCalled();
      expect(mockReportError).toHaveBeenCalledWith(
        new Error("Missing user"),
        "❌ [Google] Auth failed",
      );
      expect(res.redirect).toHaveBeenCalledWith(
        `${envVariables.CLIENT_URL}?googleAuthFailed=invalid-authentication`,
      );
    });
  });
});
