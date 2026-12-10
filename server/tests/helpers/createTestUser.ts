import User from "../../src/models/User.js";
import { hash } from "../../src/utils/index.js";

export async function createTestUser(overrides = {}) {
  return User.create({
    authMethod: "local",
    name: "Test User",
    email: "test@example.com",
    password: await hash("Password123!"),
    ...overrides,
  });
}
