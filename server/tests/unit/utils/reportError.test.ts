import { describe, it, expect, vi } from "vitest";
import { reportError } from "../../../src/utils/reportError.js";

const mockEnv = vi.hoisted(() => ({ IN_DEVELOPMENT: true }));
const mockSentry = vi.hoisted(() => ({ captureException: vi.fn() }));

vi.mock("../../../src/config/envConfig.js", () => mockEnv);
vi.mock("@sentry/node", () => mockSentry);

describe("reportError", () => {
  const error = new Error("Connection to database failed");
  const label = "❌ [Database] Connection failed";

  it("logs the label and the error to the console in development", () => {
    mockEnv.IN_DEVELOPMENT = true;
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    reportError(error, label);
    expect(consoleSpy).toHaveBeenCalledWith(label);
    expect(consoleSpy).toHaveBeenCalledWith(error);
  });

  it("sends the error to Sentry with the label as extra data in production", () => {
    mockEnv.IN_DEVELOPMENT = false;
    reportError(error, label);
    expect(mockSentry.captureException).toHaveBeenCalledWith(error, {
      extra: { label },
    });
  });
});
