import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import Board from "../../../src/models/Board.js";
import {
  setupTestDatabase,
  loginTestUser,
  createTestBoard,
  createTestUser,
} from "../../helpers/index.js";

describe("boardRouter - columns", () => {
  setupTestDatabase();

  const unknownId = "507f1f77bcf86cd799439011";

  describe("POST /api/boards/:boardId/columns:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .post(`/api/boards/${unknownId}/columns`)
        .send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it.each([
      [
        "board id",
        "invalid",
        { title: "To Do" },
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "title",
        unknownId,
        { title: "ab" },
        "Title must be at least 3 characters long",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, body, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .post(`/api/boards/${boardId}/columns`)
          .set(authHeaders)
          .send(body);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .post(`/api/boards/${unknownId}/columns`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not add a column to a board of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id);

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns).toHaveLength(0);
    });

    it("- responds with 409 when the column title is already in use", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another column",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns).toHaveLength(1);
    });

    it("- adds the column and responds with 201", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns`)
        .set(authHeaders)
        .send({ title: "  To Do  " });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        status: "success",
        message: "Column added successfully",
        data: { id: expect.any(String), title: "To Do", cards: [] },
      });
    });
  });

  describe("PATCH /api/boards/:boardId/columns/:columnId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .patch(`/api/boards/${unknownId}/columns/${unknownId}`)
        .send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it.each([
      [
        "board id",
        "invalid",
        unknownId,
        { title: "To Do" },
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "column id",
        unknownId,
        "invalid",
        { title: "To Do" },
        "Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "title",
        unknownId,
        unknownId,
        { title: "ab" },
        "Title must be at least 3 characters long",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, columnId, body, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .patch(`/api/boards/${boardId}/columns/${columnId}`)
          .set(authHeaders)
          .send(body);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch(`/api/boards/${unknownId}/columns/${unknownId}`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not change a column of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/columns/${board.columns[0]._id}`)
        .set(authHeaders)
        .send({ title: "Hacked" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].title).toBe("To Do");
    });

    it("- responds with 404 when the column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .patch(`/api/boards/${board._id}/columns/${unknownId}`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Column not found",
      });
    });

    it("- responds with 409 when the column title is already in use", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }, { title: "Done" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/columns/${board.columns[1]._id}`)
        .set(authHeaders)
        .send({ title: "To Do" });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another column",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[1].title).toBe("Done");
    });

    it("- updates the column and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/columns/${board.columns[0]._id}`)
        .set(authHeaders)
        .send({ title: "  Done  " });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Column updated successfully",
        data: { id: board.columns[0]._id.toString(), title: "Done", cards: [] },
      });
    });
  });

  describe("DELETE /api/boards/:boardId/columns/:columnId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .delete(`/api/boards/${unknownId}/columns/${unknownId}`)
        .send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it.each([
      [
        "board id",
        "invalid",
        unknownId,
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "column id",
        unknownId,
        "invalid",
        "Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, columnId, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .delete(`/api/boards/${boardId}/columns/${columnId}`)
          .set(authHeaders);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .delete(`/api/boards/${unknownId}/columns/${unknownId}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not delete a column of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .delete(`/api/boards/${board._id}/columns/${board.columns[0]._id}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns).toHaveLength(1);
    });

    it("- responds with 404 when the column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .delete(`/api/boards/${board._id}/columns/${unknownId}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Column not found",
      });
    });

    it("- deletes the column and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }, { title: "Done" }],
      });

      const response = await request(app)
        .delete(`/api/boards/${board._id}/columns/${board.columns[0]._id}`)
        .set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Column deleted successfully",
        data: {
          id: board.columns[0]._id.toString(),
          title: "To Do",
          cards: [],
        },
      });

      const updated = await Board.findById(board._id);
      expect(updated?.columns).toHaveLength(1);
      expect(updated?.columns[0].title).toBe("Done");
    });
  });
});
