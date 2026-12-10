import { describe, it, expect, vi } from "vitest";
import type { RequestHandler } from "express";
import { createMockRequest, createMockResponse } from "../../helpers/index.js";
import bodyProcessingMiddleware from "../../../src/middlewares/bodyProcessingMiddleware.js";
import { createError } from "../../../src/utils/createError.js";

const validateJsonContentType = bodyProcessingMiddleware[0] as RequestHandler;
const ensureBody = bodyProcessingMiddleware[2] as RequestHandler;

describe("bodyProcessingMiddleware", () => {
  describe("validateJsonContentType:", () => {
    it("- rejects a POST request without a content-type", () => {
      const req = createMockRequest({ method: "POST", path: "/api/boards" });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith(
        createError("UnsupportedMediaTypeError"),
      );
    });

    it("- rejects a POST request with a content-type that is not JSON", () => {
      const req = createMockRequest({
        method: "POST",
        path: "/api/boards",
        headers: { "content-type": "text/plain" },
      });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith(
        createError("UnsupportedMediaTypeError"),
      );
    });

    it("- accepts a POST request with a JSON content-type", () => {
      const req = createMockRequest({
        method: "POST",
        path: "/api/boards",
        headers: { "content-type": "application/json; charset=utf-8" },
      });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it("- accepts a GET request without a content-type", () => {
      const req = createMockRequest({ method: "GET", path: "/api/boards" });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it("- accepts a PATCH request to the excluded profile endpoint without a JSON content-type", () => {
      const req = createMockRequest({
        method: "PATCH",
        path: "/api/users/profile",
        headers: { "content-type": "multipart/form-data; boundary=abc" },
      });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it("- rejects a POST request to the profile endpoint without a JSON content-type", () => {
      const req = createMockRequest({
        method: "POST",
        path: "/api/users/profile",
        headers: { "content-type": "multipart/form-data; boundary=abc" },
      });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith(
        createError("UnsupportedMediaTypeError"),
      );
    });

    it("- accepts a PATCH request to the excluded profile endpoint with a trailing slash", () => {
      const req = createMockRequest({
        method: "PATCH",
        path: "/api/users/profile/",
        headers: { "content-type": "multipart/form-data; boundary=abc" },
      });
      const res = createMockResponse();
      const next = vi.fn();

      validateJsonContentType(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });

  describe("ensureBody:", () => {
    it("- sets an empty object when the request has no body", () => {
      const req = createMockRequest({ body: undefined });
      const res = createMockResponse();
      const next = vi.fn();

      ensureBody(req, res, next);

      expect(req.body).toEqual({});
      expect(next).toHaveBeenCalledWith();
    });

    it("- keeps the existing body untouched", () => {
      const body = { title: "Test board" };
      const req = createMockRequest({ body });
      const res = createMockResponse();
      const next = vi.fn();

      ensureBody(req, res, next);

      expect(req.body).toBe(body);
      expect(next).toHaveBeenCalledWith();
    });
  });
});
