import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import Board from "../../../src/models/Board.js";
import { CARD_PRIORITIES } from "../../../src/constants/index.js";
import {
  setupTestDatabase,
  loginTestUser,
  createTestBoard,
  createTestUser,
} from "../../helpers/index.js";

describe("boardRouter - cards", () => {
  setupTestDatabase();

  const unknownId = "507f1f77bcf86cd799439011";

  describe("POST /api/boards/:boardId/columns/:columnId/cards:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .post(`/api/boards/${unknownId}/columns/${unknownId}/cards`)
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
        {},
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "column id",
        unknownId,
        "invalid",
        {},
        "Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "title",
        unknownId,
        unknownId,
        { title: "ab" },
        "Title must be at least 3 characters long",
      ],
      [
        "description",
        unknownId,
        unknownId,
        { description: "abcd" },
        "Description must be at least 5 characters long",
      ],
      [
        "priority",
        unknownId,
        unknownId,
        { priority: "invalid" },
        `Priority must be one of: ${CARD_PRIORITIES.join(", ")}`,
      ],
      [
        "deadline format",
        unknownId,
        unknownId,
        { deadline: "01-01-2030" },
        "Deadline must be in YYYY-MM-DD format. Deadline must be an existing calendar date",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, columnId, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .post(`/api/boards/${boardId}/columns/${columnId}/cards`)
          .set(authHeaders)
          .send({
            title: "First Card",
            description: "First description",
            priority: "low",
            deadline: "2030-01-01",
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .post(`/api/boards/${unknownId}/columns/${unknownId}/cards`)
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not add a card to a board of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns/${board.columns[0]._id}/cards`)
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards).toHaveLength(0);
    });

    it("- responds with 404 when the column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns/${unknownId}/cards`)
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Column not found",
      });
    });

    it("- responds with 409 when the card title is already in use in the column", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns/${board.columns[0]._id}/cards`)
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "Another description",
          priority: "high",
          deadline: "2030-02-02",
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another card in this column",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards).toHaveLength(1);
    });

    it("- adds the card and responds with 201", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .post(`/api/boards/${board._id}/columns/${board.columns[0]._id}/cards`)
        .set(authHeaders)
        .send({
          title: "  First Card  ",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        status: "success",
        message: "Card added successfully",
        data: {
          id: expect.any(String),
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        },
      });
    });
  });

  describe("PATCH /api/boards/:boardId/columns/:columnId/cards/:cardId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .patch(
          `/api/boards/${unknownId}/columns/${unknownId}/cards/${unknownId}`,
        )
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
        unknownId,
        {},
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "column id",
        unknownId,
        "invalid",
        unknownId,
        {},
        "Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "card id",
        unknownId,
        unknownId,
        "invalid",
        {},
        "Card Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "title",
        unknownId,
        unknownId,
        unknownId,
        { title: "ab" },
        "Title must be at least 3 characters long",
      ],
      [
        "description",
        unknownId,
        unknownId,
        unknownId,
        { description: "abcd" },
        "Description must be at least 5 characters long",
      ],
      [
        "priority",
        unknownId,
        unknownId,
        unknownId,
        { priority: "invalid" },
        `Priority must be one of: ${CARD_PRIORITIES.join(", ")}`,
      ],
      [
        "deadline format",
        unknownId,
        unknownId,
        unknownId,
        { deadline: "01-01-2030" },
        "Deadline must be in YYYY-MM-DD format. Deadline must be an existing calendar date",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, columnId, cardId, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .patch(`/api/boards/${boardId}/columns/${columnId}/cards/${cardId}`)
          .set(authHeaders)
          .send({
            title: "First Card",
            description: "First description",
            priority: "low",
            deadline: "2030-01-01",
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch(
          `/api/boards/${unknownId}/columns/${unknownId}/cards/${unknownId}`,
        )
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not change a card of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${board.columns[0].cards[0]._id}`,
        )
        .set(authHeaders)
        .send({
          title: "Hacked Card",
          description: "Hacked description",
          priority: "high",
          deadline: "2030-02-02",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards[0].title).toBe("First Card");
    });

    it("- responds with 404 when the column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/columns/${unknownId}/cards/${unknownId}`,
        )
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Column not found",
      });
    });

    it("- responds with 404 when the card does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${unknownId}`,
        )
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Card not found",
      });
    });

    it("- responds with 409 when the card title is already in use in the column", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
              {
                title: "Second Card",
                description: "Second description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${board.columns[0].cards[1]._id}`,
        )
        .set(authHeaders)
        .send({
          title: "First Card",
          description: "Second description",
          priority: "low",
          deadline: "2030-01-01",
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another card in this column",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards[1].title).toBe("Second Card");
    });

    it("- updates the card and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${board.columns[0].cards[0]._id}`,
        )
        .set(authHeaders)
        .send({
          title: "  Updated Card  ",
          description: "Updated description",
          priority: "high",
          deadline: "2030-02-02",
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Card updated successfully",
        data: {
          id: board.columns[0].cards[0]._id.toString(),
          title: "Updated Card",
          description: "Updated description",
          priority: "high",
          deadline: "2030-02-02",
        },
      });
    });
  });

  describe("DELETE /api/boards/:boardId/columns/:columnId/cards/:cardId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .delete(
          `/api/boards/${unknownId}/columns/${unknownId}/cards/${unknownId}`,
        )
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
        unknownId,
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "column id",
        unknownId,
        "invalid",
        unknownId,
        "Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "card id",
        unknownId,
        unknownId,
        "invalid",
        "Card Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, columnId, cardId, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .delete(`/api/boards/${boardId}/columns/${columnId}/cards/${cardId}`)
          .set(authHeaders);

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .delete(
          `/api/boards/${unknownId}/columns/${unknownId}/cards/${unknownId}`,
        )
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not delete a card of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({
        email: "other@example.com",
      });
      const board = await createTestBoard(otherUser._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .delete(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${board.columns[0].cards[0]._id}`,
        )
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards).toHaveLength(1);
    });

    it("- responds with 404 when the column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .delete(
          `/api/boards/${board._id}/columns/${unknownId}/cards/${unknownId}`,
        )
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Column not found",
      });
    });

    it("- responds with 404 when the card does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .delete(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${unknownId}`,
        )
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Card not found",
      });
    });

    it("- deletes the card and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
              {
                title: "Second Card",
                description: "Second description",
                priority: "high",
                deadline: "2030-02-02",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .delete(
          `/api/boards/${board._id}/columns/${board.columns[0]._id}/cards/${board.columns[0].cards[0]._id}`,
        )
        .set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Card deleted successfully",
        data: {
          id: board.columns[0].cards[0]._id.toString(),
          title: "First Card",
          description: "First description",
          priority: "low",
          deadline: "2030-01-01",
        },
      });

      const updated = await Board.findById(board._id);
      expect(updated?.columns[0].cards).toHaveLength(1);
      expect(updated?.columns[0].cards[0].title).toBe("Second Card");
    });
  });

  describe("PATCH /api/boards/:boardId/cards/:cardId/move:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .patch(`/api/boards/${unknownId}/cards/${unknownId}/move`)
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
        {},
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "card id",
        unknownId,
        "invalid",
        {},
        "Card Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "source column id",
        unknownId,
        unknownId,
        { fromColumnId: "invalid" },
        "Source Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "target column id",
        unknownId,
        unknownId,
        { toColumnId: "invalid" },
        "Target Column Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "card index",
        unknownId,
        unknownId,
        { toIndex: -1 },
        "Card Index must be at least 0",
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, cardId, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .patch(`/api/boards/${boardId}/cards/${cardId}/move`)
          .set(authHeaders)
          .send({
            fromColumnId: unknownId,
            toColumnId: unknownId,
            toIndex: 0,
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch(`/api/boards/${unknownId}/cards/${unknownId}/move`)
        .set(authHeaders)
        .send({
          fromColumnId: unknownId,
          toColumnId: unknownId,
          toIndex: 0,
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not move a card of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({
        email: "other@example.com",
      });
      const board = await createTestBoard(otherUser._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
          { title: "Done" },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/cards/${board.columns[0].cards[0]._id}/move`,
        )
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: board.columns[1]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards).toHaveLength(1);
      expect(unchanged?.columns[1].cards).toHaveLength(0);
    });

    it("- responds with 404 when the source column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "Done" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/cards/${unknownId}/move`)
        .set(authHeaders)
        .send({
          fromColumnId: unknownId,
          toColumnId: board.columns[0]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Source column not found",
      });
    });

    it("- responds with 404 when the target column does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/cards/${unknownId}/move`)
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: unknownId,
          toIndex: 0,
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Target column not found",
      });
    });

    it("- responds with 404 when the card does not exist", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [{ title: "To Do" }, { title: "Done" }],
      });

      const response = await request(app)
        .patch(`/api/boards/${board._id}/cards/${unknownId}/move`)
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: board.columns[1]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Card not found",
      });
    });

    it("- responds with 409 when the target column already has a card with the same title", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
          {
            title: "Done",
            cards: [
              {
                title: "First Card",
                description: "Another description",
                priority: "high",
                deadline: "2030-02-02",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/cards/${board.columns[0].cards[0]._id}/move`,
        )
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: board.columns[1]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message:
          "A card with the same title already exists in the target column",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.columns[0].cards).toHaveLength(1);
      expect(unchanged?.columns[1].cards).toHaveLength(1);
    });

    it("- moves the card to another column and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
            ],
          },
          {
            title: "Done",
            cards: [
              {
                title: "Second Card",
                description: "Second description",
                priority: "high",
                deadline: "2030-02-02",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/cards/${board.columns[0].cards[0]._id}/move`,
        )
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: board.columns[1]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Card moved successfully",
      });

      const updated = await Board.findById(board._id);
      expect(updated?.columns[0].cards).toHaveLength(0);
      expect(updated?.columns[1].cards.map((card) => card.title)).toEqual([
        "First Card",
        "Second Card",
      ]);
    });

    it("- reorders the card inside the same column and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id, {
        columns: [
          {
            title: "To Do",
            cards: [
              {
                title: "First Card",
                description: "First description",
                priority: "low",
                deadline: "2030-01-01",
              },
              {
                title: "Second Card",
                description: "Second description",
                priority: "medium",
                deadline: "2030-02-02",
              },
              {
                title: "Third Card",
                description: "Third description",
                priority: "high",
                deadline: "2030-03-03",
              },
            ],
          },
        ],
      });

      const response = await request(app)
        .patch(
          `/api/boards/${board._id}/cards/${board.columns[0].cards[2]._id}/move`,
        )
        .set(authHeaders)
        .send({
          fromColumnId: board.columns[0]._id.toString(),
          toColumnId: board.columns[0]._id.toString(),
          toIndex: 0,
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Card moved successfully",
      });

      const updated = await Board.findById(board._id);
      expect(updated?.columns[0].cards.map((card) => card.title)).toEqual([
        "Third Card",
        "First Card",
        "Second Card",
      ]);
    });
  });
});
