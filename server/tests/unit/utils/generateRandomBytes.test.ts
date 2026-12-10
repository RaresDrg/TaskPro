import { describe, expect, it } from "vitest";
import { generateRandomBytes } from "../../../src/utils/generateRandomBytes.js";
import { envVariables } from "../../../src/config/index.js";

describe("generateRandomBytes", () => {
  it("returns a string", () => {
    const result = generateRandomBytes();
    expect(typeof result).toBe("string");
  });

  it("returns only hexadecimal characters", () => {
    const result = generateRandomBytes();
    expect(result).toMatch(/^[0-9a-f]+$/);
  });

  it("returns a string twice as long as the configured byte length", () => {
    const result = generateRandomBytes();
    expect(result).toHaveLength(envVariables.RANDOM_BYTES_LENGTH * 2);
  });

  it("returns a different value on each call", () => {
    const first = generateRandomBytes();
    const second = generateRandomBytes();
    expect(first).not.toBe(second);
  });
});
