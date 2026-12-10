import { describe, it, expect, vi } from "vitest";
import { Types } from "mongoose";
import { createMockResponse, createMockRequest } from "../../helpers/index.js";
import authSessionMiddleware from "../../../src/middlewares/authSessionMiddleware.js";
import { createError } from "../../../src/utils/createError.js";
import type * as Config from "../../../src/config/index.js";

const mockSessionService = vi.hoisted(() => ({ findSession: vi.fn() }));
const mockHandleAuthSession = vi.hoisted(() => vi.fn());

vi.mock("../../../src/services/index.js", () => ({
  sessionService: mockSessionService,
}));

vi.mock("../../../src/utils/index.js", async (importOriginal) => ({
  ...(await importOriginal<typeof Config>()),
  handleAuthSession: mockHandleAuthSession,
}));

describe("authSessionMiddleware", () => {
  const invalidAuthError = createError(
    "UnauthorizedError",
    "Access denied: invalid or expired session",
  );

  it("rejects a request without an Authorization header", async () => {
    const req = createMockRequest();
    const res = createMockResponse();
    const next = vi.fn();
    await authSessionMiddleware(req, res, next);
    expect(next).toHaveBeenCalledWith(invalidAuthError);
  });

  it("rejects a request whose scheme is not Bearer", async () => {
    const req = createMockRequest({
      headers: { authorization: `Basic ${new Types.ObjectId().toString()}` },
    });
    const res = createMockResponse();
    const next = vi.fn();
    await authSessionMiddleware(req, res, next);
    expect(next).toHaveBeenCalledWith(invalidAuthError);
  });

  it("rejects a request with an invalid session id", async () => {
    const req = createMockRequest({
      headers: { authorization: "Bearer not-an-object-id" },
    });
    const res = createMockResponse();
    const next = vi.fn();
    await authSessionMiddleware(req, res, next);
    expect(next).toHaveBeenCalledWith(invalidAuthError);
  });

  it("rejects a request without any token", async () => {
    const req = createMockRequest({
      headers: { authorization: `Bearer ${new Types.ObjectId().toString()}` },
    });
    const res = createMockResponse();
    const next = vi.fn();
    await authSessionMiddleware(req, res, next);
    expect(next).toHaveBeenCalledWith(invalidAuthError);
  });

  describe("Invalid session scenario:", () => {
    describe("access token only", () => {
      it("- rejects when no session is found", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: { accessToken: "access-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue(null);

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });

      it("- rejects when the session has no owner", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: { accessToken: "access-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: null });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });
    });

    describe("refresh token only", () => {
      it("- rejects when no session is found", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: { refreshToken: "refresh-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue(null);

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });

      it("- rejects when the session has no owner", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: { refreshToken: "refresh-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: null });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });
    });

    describe("both tokens", () => {
      it("- rejects when neither finds a session", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce(null);

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });

      it("- rejects when neither finds a session with an owner", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce({ owner: null })
          .mockResolvedValueOnce({ owner: null });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });

      it("- rejects when access finds no owner and refresh finds no session", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce({ owner: null })
          .mockResolvedValueOnce(null);

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });

      it("- rejects when access finds no session and refresh finds no owner", async () => {
        const sessionId = new Types.ObjectId();
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ owner: null });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(next).toHaveBeenCalledWith(invalidAuthError);
      });
    });
  });

  describe("Valid session scenario:", () => {
    describe("access token only", () => {
      it("- finds the session and sets req.user", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: { accessToken: "access-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });
    });

    describe("refresh token only", () => {
      it("- finds the session, renews it and sets req.user", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: { refreshToken: "refresh-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).toHaveBeenCalledWith(
          user._id,
          "renew",
          res,
        );
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });

      it("- finds the session and sets req.user without renewing on logout", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: { refreshToken: "refresh-token-value" },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
          path: "/logout",
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).not.toHaveBeenCalled();
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });
    });

    describe("both tokens", () => {
      it("- access finds the session: does not fall back to refresh token, and sets req.user", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession.mockResolvedValue({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(1);
        expect(mockSessionService.findSession).toHaveBeenCalledWith({
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockHandleAuthSession).not.toHaveBeenCalled();
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });

      it("- access finds no session: falls back to the refresh token, renews and sets req.user", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).toHaveBeenCalledWith(
          user._id,
          "renew",
          res,
        );
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });

      it("- access finds no session: falls back to the refresh token and sets req.user without renewing on logout", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
          path: "/logout",
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).not.toHaveBeenCalled();
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });

      it("- access finds a session with no owner: falls back to the refresh token, renews and sets req.user", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce({ owner: null })
          .mockResolvedValueOnce({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).toHaveBeenCalledWith(
          user._id,
          "renew",
          res,
        );
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });

      it("- access finds a session with no owner: falls back to the refresh token and sets req.user without renewing on logout", async () => {
        const sessionId = new Types.ObjectId();
        const user = { _id: new Types.ObjectId() };
        const req = createMockRequest({
          signedCookies: {
            accessToken: "access-token-value",
            refreshToken: "refresh-token-value",
          },
          headers: { authorization: `Bearer ${sessionId.toString()}` },
          path: "/logout",
        });
        const res = createMockResponse();
        const next = vi.fn();

        mockSessionService.findSession
          .mockResolvedValueOnce({ owner: null })
          .mockResolvedValueOnce({ owner: user });

        await authSessionMiddleware(req, res, next);

        expect(mockSessionService.findSession).toHaveBeenCalledTimes(2);
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(1, {
          _id: sessionId,
          accessToken: "access-token-value",
        });
        expect(mockSessionService.findSession).toHaveBeenNthCalledWith(2, {
          _id: sessionId,
          refreshToken: "refresh-token-value",
        });
        expect(mockHandleAuthSession).not.toHaveBeenCalled();
        expect(req.user).toBe(user);
        expect(next).toHaveBeenCalledWith();
      });
    });
  });
});
