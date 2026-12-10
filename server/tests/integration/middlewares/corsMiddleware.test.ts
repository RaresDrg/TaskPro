import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";

describe("corsMiddleware", () => {
  it("- does not allow cross-origin requests when not in development", async () => {
    const response = await request(app)
      .get("/health-check")
      .set("Origin", "https://evil.example.com");
    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
    expect(
      response.headers["access-control-allow-credentials"],
    ).toBeUndefined();
  });
});
