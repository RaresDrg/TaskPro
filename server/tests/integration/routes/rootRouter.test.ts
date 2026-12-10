import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";

describe("rootRouter", () => {
  it("- redirects GET / to /api-docs", async () => {
    const response = await request(app).get("/");
    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/api-docs");
  });

  it("- serves the Swagger documentation page at GET /api-docs/", async () => {
    const response = await request(app).get("/api-docs/");
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
  });

  it("- responds to GET /health-check with a confirmation message", async () => {
    const response = await request(app).get("/health-check");
    expect(response.status).toBe(200);
    expect(response.text).toBe("🚀 TaskPro API is running.");
  });
});
