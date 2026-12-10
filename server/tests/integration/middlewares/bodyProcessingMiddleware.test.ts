import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { JSON_BODY_LIMIT } from "../../../src/constants/index.js";

describe("bodyProcessingMiddleware", () => {
  it("- responds with 400 for a body that is not valid JSON", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{ invalid json");
    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: "failed",
      message: "Invalid request body — it must be valid JSON format",
    });
  });

  it("- responds with 413 for a body larger than the allowed limit", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send(JSON.stringify({ data: "a".repeat(200 * 1024) }));
    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      status: "failed",
      message: `Payload too large — maximum allowed is ${JSON_BODY_LIMIT}`,
    });
  });
});
