import request from "supertest";
import app from "../../src/app.js";
import { createTestUser } from "./createTestUser.js";

export async function loginTestUser() {
  const user = await createTestUser();

  const response = await request(app).post("/api/auth/login").send({
    email: user.email,
    password: "Password123!",
  });

  const setCookie = (response.headers["set-cookie"] ??
    []) as unknown as string[];
  const cookies = setCookie.map((cookie) => cookie.split(";")[0]).join("; ");

  const authHeaders = {
    Cookie: cookies,
    Authorization: `Bearer ${response.headers["session-id"]}`,
  };

  return { user, authHeaders };
}
