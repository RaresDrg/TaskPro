import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { setupTestDatabase } from "../../helpers/index.js";
import { envVariables } from "../../../src/config/index.js";

describe("missingRouteMiddleware", () => {
  setupTestDatabase();

  it("- responds with 404 for a route that does not exist", async () => {
    const response = await request(app).get("/api/this-route-does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      status: "failed",
      message: `API route not found. Check the documentation at: ${envVariables.SERVER_URL}/api-docs`,
    });
  });
});
