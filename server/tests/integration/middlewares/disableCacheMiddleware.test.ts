import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";

describe("disableCacheMiddleware", () => {
  it("- sets the no-cache headers on a response", async () => {
    const response = await request(app).get("/health-check");
    expect(response.headers["cache-control"]).toBe(
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    expect(response.headers["pragma"]).toBe("no-cache");
    expect(response.headers["expires"]).toBe("0");
  });
});
