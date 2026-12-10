import { describe, it, expect, vi } from "vitest";
import type { Request } from "express";
import { getClientIp } from "../../../src/utils/getClientIp.js";

const mockEnv = vi.hoisted(() => ({ IN_DEVELOPMENT: true }));

vi.mock("../../../src/config/index.js", () => ({ envVariables: mockEnv }));

describe("getClientIp", () => {
  it("returns req.ip when it is present in development", () => {
    mockEnv.IN_DEVELOPMENT = true;
    const ip = "203.0.113.5";
    const req = { ip, headers: {} } as unknown as Request;
    const result = getClientIp(req);
    expect(result).toBe(ip);
  });

  it("returns 'unknown' when req.ip is missing in development", () => {
    mockEnv.IN_DEVELOPMENT = true;
    const req = { headers: {} } as unknown as Request;
    const result = getClientIp(req);
    expect(result).toBe("unknown");
  });

  it("returns the x-forwarded-for IP when it has a single value in production", () => {
    mockEnv.IN_DEVELOPMENT = false;
    const ip = "203.0.113.5";
    const req = { headers: { "x-forwarded-for": ip } } as unknown as Request;
    const result = getClientIp(req);
    expect(result).toBe(ip);
  });

  it("returns the first IP when x-forwarded-for has multiple values in production", () => {
    mockEnv.IN_DEVELOPMENT = false;
    const clientIp = "203.0.113.5";
    const proxyIp = "70.41.3.18";
    const req = {
      headers: { "x-forwarded-for": `${clientIp}, ${proxyIp}` },
    } as unknown as Request;
    const result = getClientIp(req);
    expect(result).toBe(clientIp);
  });

  it("returns 'unknown' when x-forwarded-for is missing in production", () => {
    mockEnv.IN_DEVELOPMENT = false;
    const req = { headers: {} } as unknown as Request;
    const result = getClientIp(req);
    expect(result).toBe("unknown");
  });
});
