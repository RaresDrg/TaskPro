import type { Request } from "express";

export function createMockRequest(overrides: Record<string, unknown> = {}) {
  return {
    signedCookies: {},
    headers: {},
    body: {},
    path: "/",
    ...overrides,
  } as unknown as Request & { user?: unknown };
}
