import { describe, it, expect } from "vitest";
import { hash, compareHashedData } from "../../../src/utils/manageHashing.js";

describe("hash", () => {
  it("returns a string", async () => {
    const hashedText = await hash("Password123");
    expect(typeof hashedText).toBe("string");
  });

  it("returns a bcrypt-formatted hash", async () => {
    const hashedText = await hash("Password123");
    expect(hashedText).toMatch(/^\$2[aby]\$\d{2}\$.{53}$/);
  });

  it("does not return the original text", async () => {
    const plainText = "Password123";
    const hashedText = await hash(plainText);
    expect(hashedText).not.toBe(plainText);
  });

  it("returns a different hash each time for the same input", async () => {
    const plainText = "Password123";
    const firstHash = await hash(plainText);
    const secondHash = await hash(plainText);
    expect(firstHash).not.toBe(secondHash);
  });
});

describe("compareHashedData", () => {
  it("returns true when the plain text matches the hash", async () => {
    const plainText = "Password123";
    const hashedText = await hash(plainText);
    const isMatch = await compareHashedData(plainText, hashedText);
    expect(isMatch).toBe(true);
  });

  it("returns false when the plain text doesn't match the hash", async () => {
    const plainText = "Password123";
    const hashedRandomText = await hash("Random456");
    const isMatch = await compareHashedData(plainText, hashedRandomText);
    expect(isMatch).toBe(false);
  });
});
