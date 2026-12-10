import { vi } from "vitest";

vi.mock("../src/middlewares/loggerMiddleware.js", () => ({
  default: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

vi.mock("../src/middlewares/rateLimitMiddleware.js", () => ({
  default: (_req: unknown, _res: unknown, next: () => void) => next(),
}));
