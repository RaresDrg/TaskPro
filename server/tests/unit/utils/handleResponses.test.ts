import { describe, it, expect } from "vitest";
import { createMockResponse } from "../../helpers/index.js";
import {
  sendSuccessResponse,
  sendFailureResponse,
} from "../../../src/utils/handleResponses.js";

describe("sendSuccessResponse", () => {
  it("sets the given status code", () => {
    const statusCode = 201;
    const res = createMockResponse();
    sendSuccessResponse(res, statusCode, { message: "Created" });
    expect(res.status).toHaveBeenCalledWith(statusCode);
  });

  it("sends the body together with a success status", () => {
    const body = { message: "Created", data: [] };
    const res = createMockResponse();
    sendSuccessResponse(res, 201, body);
    expect(res.json).toHaveBeenCalledWith({ status: "success", ...body });
  });
});

describe("sendFailureResponse", () => {
  it("sets the given status code", () => {
    const statusCode = 404;
    const res = createMockResponse();
    sendFailureResponse(res, statusCode, "User not found");
    expect(res.status).toHaveBeenCalledWith(statusCode);
  });

  it("sends the message together with a failed status", () => {
    const message = "User not found";
    const res = createMockResponse();
    sendFailureResponse(res, 404, message);
    expect(res.json).toHaveBeenCalledWith({ status: "failed", message });
  });
});
