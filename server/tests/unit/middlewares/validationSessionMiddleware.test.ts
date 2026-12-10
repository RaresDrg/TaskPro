import { describe, it, expect, vi } from "vitest";
import { Types } from "mongoose";
import { ValidationError } from "joi";
import { createMockResponse, createMockRequest } from "../../helpers/index.js";
import validationSessionMiddleware from "../../../src/middlewares/validationSessionMiddleware.js";
import { createError } from "../../../src/utils/createError.js";

const mockSessionService = vi.hoisted(() => ({
  findSessionAndDelete: vi.fn(),
}));

vi.mock("../../../src/services/index.js", () => ({
  sessionService: mockSessionService,
}));

describe("validationSessionMiddleware", () => {
  const validationToken = "124m142asfkmasfaksf124124";

  const invalidTokenError = createError(
    "NotFoundError",
    "The provided validation token is invalid or has expired",
  );

  it("rejects a request without a validation token", async () => {
    const req = createMockRequest();
    const res = createMockResponse();
    const next = vi.fn();

    await validationSessionMiddleware(req, res, next);

    expect(mockSessionService.findSessionAndDelete).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(ValidationError));
  });

  it("rejects a request when no session is found", async () => {
    const req = createMockRequest({ body: { validationToken } });
    const res = createMockResponse();
    const next = vi.fn();

    mockSessionService.findSessionAndDelete.mockResolvedValue(null);

    await validationSessionMiddleware(req, res, next);

    expect(mockSessionService.findSessionAndDelete).toHaveBeenCalledWith({
      validationToken,
    });
    expect(next).toHaveBeenCalledWith(invalidTokenError);
  });

  it("rejects a request when the session found has no owner", async () => {
    const req = createMockRequest({ body: { validationToken } });
    const res = createMockResponse();
    const next = vi.fn();

    mockSessionService.findSessionAndDelete.mockResolvedValue({ owner: null });

    await validationSessionMiddleware(req, res, next);

    expect(mockSessionService.findSessionAndDelete).toHaveBeenCalledWith({
      validationToken,
    });
    expect(next).toHaveBeenCalledWith(invalidTokenError);
  });

  it("finds and deletes the session and sets req.user", async () => {
    const user = { _id: new Types.ObjectId() };
    const req = createMockRequest({ body: { validationToken } });
    const res = createMockResponse();
    const next = vi.fn();

    mockSessionService.findSessionAndDelete.mockResolvedValue({
      owner: user,
    });

    await validationSessionMiddleware(req, res, next);

    expect(mockSessionService.findSessionAndDelete).toHaveBeenCalledWith({
      validationToken,
    });
    expect(req.user).toBe(user);
    expect(next).toHaveBeenCalledWith();
  });
});
