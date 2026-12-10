import { vi } from "vitest";
import type { Response } from "express";

export function createMockResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
    setHeader: vi.fn(),
    cookie: vi.fn(),
    redirect: vi.fn(),
  } as unknown as Response;
}
