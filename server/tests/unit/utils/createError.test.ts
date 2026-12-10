import { describe, it, expect } from "vitest";
import { createError } from "../../../src/utils/createError.js";

describe("createError", () => {
  it("returns an Error instance", () => {
    const error = createError("NotFoundError", "User not found");
    expect(error).toBeInstanceOf(Error);
  });

  it("sets the error name", () => {
    const error = createError("NotFoundError", "User not found");
    expect(error.name).toBe("NotFoundError");
  });

  it("sets the error message", () => {
    const error = createError("NotFoundError", "User not found");
    expect(error.message).toBe("User not found");
  });

  it("uses an empty message when none is given", () => {
    const error = createError("NotFoundError");
    expect(error.message).toBe("");
  });
});
