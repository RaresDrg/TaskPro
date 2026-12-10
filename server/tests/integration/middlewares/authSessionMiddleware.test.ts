import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import { setupTestDatabase, loginTestUser } from "../../helpers/index.js";

describe("authSessionMiddleware", () => {
  setupTestDatabase();

  describe("Session renewal:", () => {
    it("- renews the session when only the refresh token is sent", async () => {
      const { authHeaders } = await loginTestUser();
      const refreshCookie = authHeaders.Cookie.split("; ").find((cookie) =>
        cookie.startsWith("refreshToken="),
      )!;

      const renewed = await request(app).get("/api/boards").set({
        Cookie: refreshCookie,
        Authorization: authHeaders.Authorization,
      });

      expect(renewed.status).toBe(200);
      const renewedCookies = renewed.headers[
        "set-cookie"
      ] as unknown as string[];
      expect(renewedCookies).toEqual(
        expect.arrayContaining([
          expect.stringContaining("accessToken="),
          expect.stringContaining("refreshToken="),
        ]),
      );

      const newRefreshCookie = renewedCookies
        .find((cookie) => cookie.startsWith("refreshToken="))!
        .split(";")[0];
      expect(newRefreshCookie).not.toBe(refreshCookie);

      const accessCookie = renewedCookies
        .find((cookie) => cookie.startsWith("accessToken="))!
        .split(";")[0];
      const reused = await request(app).get("/api/boards").set({
        Cookie: accessCookie,
        Authorization: authHeaders.Authorization,
      });
      expect(reused.status).toBe(200);
    });
  });

  describe("Logout:", () => {
    it("- logs out with only the refresh token, without renewing the session", async () => {
      const { authHeaders } = await loginTestUser();
      const refreshCookie = authHeaders.Cookie.split("; ").find((cookie) =>
        cookie.startsWith("refreshToken="),
      )!;

      const response = await request(app).delete("/api/auth/logout").set({
        Cookie: refreshCookie,
        Authorization: authHeaders.Authorization,
      });

      expect(response.status).toBe(200);
      const cookies = response.headers["set-cookie"] as unknown as string[];
      expect(cookies).toHaveLength(2);
      cookies.forEach((cookie) =>
        expect(cookie).toMatch(/^(accessToken|refreshToken)=;/),
      );

      const reused = await request(app).delete("/api/auth/logout").set({
        Cookie: refreshCookie,
        Authorization: authHeaders.Authorization,
      });
      expect(reused.status).toBe(401);
    });
  });
});
