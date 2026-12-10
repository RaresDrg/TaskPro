import { describe, it, expect } from "vitest";
import { ValidationError } from "joi";
import { Types } from "mongoose";
import validateData from "../../../src/config/validationConfig.js";
import {
  THEMES,
  BOARD_ICONS,
  BOARD_BACKGROUNDS,
  CARD_PRIORITIES,
} from "../../../src/constants/appConstants.js";

describe("validateData", () => {
  it("validates only the fields it receives", () => {
    expect(() => validateData({ name: "Rares" })).not.toThrow();
  });

  it("throws a ValidationError when the data is invalid", () => {
    expect(() => validateData({ name: "ab", email: "test" })).toThrow(
      ValidationError,
    );
  });

  it("reports every invalid field, not just the first one", () => {
    expect(() => validateData({ name: "ab", email: "test" })).toThrow(
      /Name.*Email/s,
    );
  });

  describe("validates field rules:", () => {
    it("- name", () => {
      expect(() => validateData({ name: 123 })).toThrow(ValidationError);
      expect(() => validateData({ name: "       " })).toThrow(ValidationError);
      expect(() => validateData({ name: "   ab   " })).toThrow(ValidationError);
      expect(() => validateData({ name: "ab" })).toThrow(ValidationError);
      expect(() => validateData({ name: "a".repeat(51) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ name: "Dan" })).not.toThrow();
      expect(() => validateData({ name: "a".repeat(50) })).not.toThrow();
    });

    it("- email", () => {
      expect(() => validateData({ email: 123 })).toThrow(ValidationError);
      expect(() => validateData({ email: "       " })).toThrow(ValidationError);
      expect(() => validateData({ email: "test" })).toThrow(ValidationError);
      expect(() => validateData({ email: "test@" })).toThrow(ValidationError);
      expect(() => validateData({ email: "@yahoo.com" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ email: "test@yahoo" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ email: "te st@yahoo.com" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ email: "test@yahoo.com" })).not.toThrow();
    });

    it("- password", () => {
      expect(() => validateData({ password: 123 })).toThrow(ValidationError);
      expect(() => validateData({ password: "Abc12" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ password: "Aa1" + "a".repeat(48) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ password: "password1" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ password: "PASSWORD1" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ password: "Password" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ password: "Abcdef12" })).not.toThrow();
      expect(() =>
        validateData({ password: "Aa1" + "a".repeat(47) }),
      ).not.toThrow();
    });

    it("- loginPassword", () => {
      expect(() => validateData({ loginPassword: 123 })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ loginPassword: "" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ loginPassword: "abc" })).not.toThrow();
    });

    it("- comment", () => {
      expect(() => validateData({ comment: 123 })).toThrow(ValidationError);
      expect(() => validateData({ comment: "       " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ comment: "   abcdefghi   " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ comment: "a".repeat(9) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ comment: "a".repeat(401) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ comment: "a".repeat(10) })).not.toThrow();
      expect(() => validateData({ comment: "a".repeat(400) })).not.toThrow();
    });

    it("- theme", () => {
      expect(() => validateData({ theme: 123 })).toThrow(ValidationError);
      expect(() => validateData({ theme: "" })).toThrow(ValidationError);
      expect(() => validateData({ theme: "not-a-theme" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ theme: THEMES[0] })).not.toThrow();
    });

    it("- title", () => {
      expect(() => validateData({ title: 123 })).toThrow(ValidationError);
      expect(() => validateData({ title: "       " })).toThrow(ValidationError);
      expect(() => validateData({ title: "   ab   " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ title: "ab" })).toThrow(ValidationError);
      expect(() => validateData({ title: "a".repeat(51) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ title: "abc" })).not.toThrow();
      expect(() => validateData({ title: "a".repeat(50) })).not.toThrow();
    });

    it("- icon", () => {
      expect(() => validateData({ icon: 123 })).toThrow(ValidationError);
      expect(() => validateData({ icon: "" })).toThrow(ValidationError);
      expect(() => validateData({ icon: "not-an-icon" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ icon: BOARD_ICONS[0] })).not.toThrow();
    });

    it("- background", () => {
      expect(() => validateData({ background: 123 })).toThrow(ValidationError);
      expect(() => validateData({ background: "" })).toThrow(ValidationError);
      expect(() => validateData({ background: "not-a-background" })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ background: BOARD_BACKGROUNDS[0] }),
      ).not.toThrow();
    });

    it("- description", () => {
      expect(() => validateData({ description: 123 })).toThrow(ValidationError);
      expect(() => validateData({ description: "       " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ description: "   abcd   " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ description: "a".repeat(4) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ description: "a".repeat(401) })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ description: "a".repeat(5) })).not.toThrow();
      expect(() =>
        validateData({ description: "a".repeat(400) }),
      ).not.toThrow();
    });

    it("- priority", () => {
      expect(() => validateData({ priority: 123 })).toThrow(ValidationError);
      expect(() => validateData({ priority: "" })).toThrow(ValidationError);
      expect(() => validateData({ priority: "not-a-priority" })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ priority: CARD_PRIORITIES[0] }),
      ).not.toThrow();
    });

    it("- deadline", () => {
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      expect(() => validateData({ deadline: 123 })).toThrow(ValidationError);
      expect(() => validateData({ deadline: "" })).toThrow(ValidationError);
      expect(() => validateData({ deadline: "asfa" })).toThrow(ValidationError);
      expect(() => validateData({ deadline: "01-02-2099" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ deadline: "2099-02-31" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ deadline: "2099-13-01" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ deadline: yesterday })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ deadline: today })).not.toThrow();
      expect(() => validateData({ deadline: "2099-12-31" })).not.toThrow();
    });

    it("- validationToken", () => {
      expect(() => validateData({ validationToken: 123 })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ validationToken: "" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ validationToken: "       " })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ validationToken: "abc123" })).not.toThrow();
    });

    it("- boardId", () => {
      expect(() => validateData({ boardId: 123 })).toThrow(ValidationError);
      expect(() => validateData({ boardId: "" })).toThrow(ValidationError);
      expect(() => validateData({ boardId: "abc" })).toThrow(ValidationError);
      expect(() => validateData({ boardId: "z".repeat(24) })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ boardId: new Types.ObjectId().toString() }),
      ).not.toThrow();
    });

    it("- columnId", () => {
      expect(() => validateData({ columnId: 123 })).toThrow(ValidationError);
      expect(() => validateData({ columnId: "" })).toThrow(ValidationError);
      expect(() => validateData({ columnId: "abc" })).toThrow(ValidationError);
      expect(() => validateData({ columnId: "z".repeat(24) })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ columnId: new Types.ObjectId().toString() }),
      ).not.toThrow();
    });

    it("- cardId", () => {
      expect(() => validateData({ cardId: 123 })).toThrow(ValidationError);
      expect(() => validateData({ cardId: "" })).toThrow(ValidationError);
      expect(() => validateData({ cardId: "abc" })).toThrow(ValidationError);
      expect(() => validateData({ cardId: "z".repeat(24) })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ cardId: new Types.ObjectId().toString() }),
      ).not.toThrow();
    });

    it("- fromColumnId", () => {
      expect(() => validateData({ fromColumnId: 123 })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ fromColumnId: "" })).toThrow(ValidationError);
      expect(() => validateData({ fromColumnId: "abc" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ fromColumnId: "z".repeat(24) })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ fromColumnId: new Types.ObjectId().toString() }),
      ).not.toThrow();
    });

    it("- toColumnId", () => {
      expect(() => validateData({ toColumnId: 123 })).toThrow(ValidationError);
      expect(() => validateData({ toColumnId: "" })).toThrow(ValidationError);
      expect(() => validateData({ toColumnId: "abc" })).toThrow(
        ValidationError,
      );
      expect(() => validateData({ toColumnId: "z".repeat(24) })).toThrow(
        ValidationError,
      );
      expect(() =>
        validateData({ toColumnId: new Types.ObjectId().toString() }),
      ).not.toThrow();
    });

    it("- toIndex", () => {
      expect(() => validateData({ toIndex: "1" })).toThrow(ValidationError);
      expect(() => validateData({ toIndex: 1.5 })).toThrow(ValidationError);
      expect(() => validateData({ toIndex: -1 })).toThrow(ValidationError);
      expect(() => validateData({ toIndex: 0 })).not.toThrow();
      expect(() => validateData({ toIndex: 5 })).not.toThrow();
    });
  });
});
