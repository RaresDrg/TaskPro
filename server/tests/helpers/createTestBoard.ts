import type { Types } from "mongoose";
import Board from "../../src/models/Board.js";

export function createTestBoard(owner: Types.ObjectId, overrides = {}) {
  return Board.create({
    owner,
    title: "Test Board",
    icon: "icon-project",
    background: "bgdefault",
    ...overrides,
  });
}
