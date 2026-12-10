import { describe, it, expect } from "vitest";
import { normalizePath } from "../../../src/utils/normalizePath.js";

describe("normalizePath", () => {
  it("converts the path to lowercase", () => {
    const result = normalizePath("/API/Users");
    expect(result).toBe("/api/users");
  });

  it("removes a trailing slash", () => {
    const result = normalizePath("/api/users/");
    expect(result).toBe("/api/users");
  });

  it("removes multiple trailing slashes", () => {
    const result = normalizePath("/api/users///");
    expect(result).toBe("/api/users");
  });

  it("returns '/' for the root path", () => {
    const result = normalizePath("/");
    expect(result).toBe("/");
  });
});
