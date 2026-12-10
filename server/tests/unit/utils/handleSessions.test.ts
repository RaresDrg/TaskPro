import { describe, it, expect, vi, afterEach } from "vitest";
import { Types } from "mongoose";
import {
  handleAuthSession,
  handleValidationSession,
} from "../../../src/utils/handleSessions.js";
import { createMockResponse } from "../../helpers/index.js";

const mockGenerateRandomBytes = vi.hoisted(() => vi.fn());
const mockSessionService = vi.hoisted(() => ({
  addSession: vi.fn(),
  updateSession: vi.fn(),
}));

vi.mock("../../../src/services/index.js", () => ({
  sessionService: mockSessionService,
}));
vi.mock("../../../src/utils/generateRandomBytes.js", () => ({
  generateRandomBytes: mockGenerateRandomBytes,
}));

afterEach(() => {
  vi.useRealTimers();
});

describe("handleAuthSession", () => {
  it("init: creates the session, sets the session-id header and both cookies", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T00:00:00.000Z"));

    const userId = new Types.ObjectId();
    const sessionId = new Types.ObjectId();
    const res = createMockResponse();

    mockGenerateRandomBytes
      .mockReturnValueOnce("access-token-value")
      .mockReturnValueOnce("refresh-token-value");
    mockSessionService.addSession.mockResolvedValue({ _id: sessionId });

    await handleAuthSession(userId, "init", res);

    expect(mockSessionService.addSession).toHaveBeenCalledWith({
      owner: userId,
      type: "auth",
      accessToken: "access-token-value",
      refreshToken: "refresh-token-value",
      expiresAt: new Date("2030-01-02T00:00:00.000Z"),
    });

    expect(res.setHeader).toHaveBeenCalledWith(
      "session-id",
      sessionId.toString(),
    );
    expect(res.setHeader).toHaveBeenCalledWith(
      "Access-Control-Expose-Headers",
      "session-id",
    );

    expect(res.cookie).toHaveBeenCalledWith(
      "accessToken",
      "access-token-value",
      {
        httpOnly: true,
        secure: true,
        signed: true,
        maxAge: 15 * 60 * 1000,
        sameSite: "lax",
      },
    );
    expect(res.cookie).toHaveBeenCalledWith(
      "refreshToken",
      "refresh-token-value",
      {
        httpOnly: true,
        secure: true,
        signed: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "lax",
      },
    );
  });

  it("renew: updates the existing session, sets both cookies and does not set the session-id header", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T00:00:00.000Z"));

    const userId = new Types.ObjectId();
    const sessionId = new Types.ObjectId();
    const res = createMockResponse();

    mockGenerateRandomBytes
      .mockReturnValueOnce("access-token-value")
      .mockReturnValueOnce("refresh-token-value");
    mockSessionService.updateSession.mockResolvedValue({ _id: sessionId });

    await handleAuthSession(userId, "renew", res);

    expect(mockSessionService.updateSession).toHaveBeenCalledWith(
      { owner: userId, type: "auth" },
      {
        owner: userId,
        type: "auth",
        accessToken: "access-token-value",
        refreshToken: "refresh-token-value",
        expiresAt: new Date("2030-01-02T00:00:00.000Z"),
      },
    );

    expect(res.setHeader).not.toHaveBeenCalled();

    expect(res.cookie).toHaveBeenCalledWith(
      "accessToken",
      "access-token-value",
      {
        httpOnly: true,
        secure: true,
        signed: true,
        maxAge: 15 * 60 * 1000,
        sameSite: "lax",
      },
    );
    expect(res.cookie).toHaveBeenCalledWith(
      "refreshToken",
      "refresh-token-value",
      {
        httpOnly: true,
        secure: true,
        signed: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "lax",
      },
    );
  });
});

describe("handleValidationSession", () => {
  it("creates a validation session and returns its token", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T00:00:00.000Z"));

    const userId = new Types.ObjectId();
    const sessionId = new Types.ObjectId();

    mockGenerateRandomBytes.mockReturnValueOnce("validation-token-value");
    mockSessionService.addSession.mockResolvedValue({ _id: sessionId });

    const validationToken = await handleValidationSession(userId);

    expect(mockSessionService.addSession).toHaveBeenCalledWith({
      owner: userId,
      type: "validation",
      validationToken: "validation-token-value",
      expiresAt: new Date("2030-01-01T00:15:00.000Z"),
    });
    expect(validationToken).toBe("validation-token-value");
  });
});
