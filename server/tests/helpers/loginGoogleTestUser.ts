import request from "supertest";
import app from "../../src/app.js";
import User from "../../src/models/User.js";
import { handleValidationSession } from "../../src/utils/index.js";

export async function loginGoogleTestUser() {
  const user = await User.create({
    authMethod: "google",
    name: "Google User",
    email: "test@example.com",
  });
  const validationToken = await handleValidationSession(user._id);

  const response = await request(app)
    .post("/api/auth/google/finalize")
    .send({ validationToken });

  const setCookie = (response.headers["set-cookie"] ??
    []) as unknown as string[];
  const cookies = setCookie.map((cookie) => cookie.split(";")[0]).join("; ");

  const authHeaders = {
    Cookie: cookies,
    Authorization: `Bearer ${response.headers["session-id"]}`,
  };

  return { user, authHeaders };
}
