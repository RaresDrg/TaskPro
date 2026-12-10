import { describe, it, expect, vi } from "vitest";
import multer from "multer";
import { createMockRequest, createMockResponse } from "../../helpers/index.js";
import errorMiddleware from "../../../src/middlewares/errorMiddleware.js";
import { createError } from "../../../src/utils/createError.js";
import {
  JSON_BODY_LIMIT,
  PROFILE_PHOTO_MAX_SIZE,
} from "../../../src/constants/index.js";

const mockSendFailureResponse = vi.hoisted(() => vi.fn());
const mockReportError = vi.hoisted(() => vi.fn());

vi.mock("../../../src/utils/index.js", () => ({
  sendFailureResponse: mockSendFailureResponse,
  reportError: mockReportError,
}));

describe("errorMiddleware", () => {
  describe("Errors that forward their own message:", () => {
    it.each([
      ["ValidationError", 400],
      ["UnauthorizedError", 401],
      ["ForbiddenError", 403],
      ["NotFoundError", 404],
      ["ConflictError", 409],
      ["RateLimitError", 429],
    ] as const)(
      "- %s responds with status %i and its own message",
      (name, statusCode) => {
        const error = createError(name, "Some error message");
        const req = createMockRequest();
        const res = createMockResponse();
        const next = vi.fn();

        errorMiddleware(error, req, res, next);

        expect(mockSendFailureResponse).toHaveBeenCalledWith(
          res,
          statusCode,
          "Some error message",
        );
      },
    );
  });

  describe("Errors that respond with a fixed message:", () => {
    it.each([
      [
        "CastError",
        400,
        "Invalid ID format — it must be a 24-character hexadecimal string",
      ],
      [
        "PayloadTooLargeError",
        413,
        `Payload too large — maximum allowed is ${JSON_BODY_LIMIT}`,
      ],
      [
        "UnsupportedMediaTypeError",
        415,
        "Unsupported Media Type — only application/json is allowed",
      ],
      [
        "InternalServerError",
        500,
        "We're experiencing technical difficulties. Please try again later",
      ],
      [
        "BadGatewayError",
        502,
        "We're experiencing issues with an external service. Please try again later",
      ],
    ] as const)(
      "- %s responds with status %i and its fixed message",
      (name, statusCode, message) => {
        const error = createError(name, "Original error message");
        const req = createMockRequest();
        const res = createMockResponse();
        const next = vi.fn();

        errorMiddleware(error, req, res, next);

        expect(mockSendFailureResponse).toHaveBeenCalledWith(
          res,
          statusCode,
          message,
        );
      },
    );
  });

  describe("MulterError:", () => {
    it("- responds with status 400 and a size message when the file is too large", () => {
      const error = new multer.MulterError("LIMIT_FILE_SIZE");
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();

      errorMiddleware(error, req, res, next);

      expect(mockSendFailureResponse).toHaveBeenCalledWith(
        res,
        400,
        `Profile photo must be smaller than ${PROFILE_PHOTO_MAX_SIZE / 1_000_000} MB`,
      );
    });

    it("- responds with status 400 and its own message for any other Multer error", () => {
      const error = new multer.MulterError("LIMIT_UNEXPECTED_FILE");
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();

      errorMiddleware(error, req, res, next);

      expect(mockSendFailureResponse).toHaveBeenCalledWith(
        res,
        400,
        error.message,
      );
    });
  });

  describe("SyntaxError:", () => {
    it("- responds with status 400 and does not report an invalid JSON body", () => {
      const error = Object.assign(new SyntaxError("Unexpected token"), {
        type: "entity.parse.failed",
      });
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();

      errorMiddleware(error, req, res, next);

      expect(mockReportError).not.toHaveBeenCalled();
      expect(mockSendFailureResponse).toHaveBeenCalledWith(
        res,
        400,
        "Invalid request body — it must be valid JSON format",
      );
    });

    it("- responds with status 500 and reports any other SyntaxError", () => {
      const error = new SyntaxError("Unexpected token");
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();

      errorMiddleware(error, req, res, next);

      expect(mockReportError).toHaveBeenCalledWith(error, "❌ [Syntax Error]");
      expect(mockSendFailureResponse).toHaveBeenCalledWith(
        res,
        500,
        "Internal server error",
      );
    });
  });

  describe("Unknown errors:", () => {
    it("- responds with status 500 and reports an unhandled error", () => {
      const error = new Error("Something unexpected");
      const req = createMockRequest();
      const res = createMockResponse();
      const next = vi.fn();

      errorMiddleware(error, req, res, next);

      expect(mockReportError).toHaveBeenCalledWith(
        error,
        "❌ [Unhandled error]",
      );
      expect(mockSendFailureResponse).toHaveBeenCalledWith(
        res,
        500,
        "Internal server error",
      );
    });
  });
});
