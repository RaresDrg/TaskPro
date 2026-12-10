import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../../src/app.js";
import Board from "../../../src/models/Board.js";
import {
  BOARD_ICONS,
  BOARD_BACKGROUNDS,
} from "../../../src/constants/index.js";
import {
  setupTestDatabase,
  loginTestUser,
  createTestBoard,
  createTestUser,
} from "../../helpers/index.js";

describe("boardRouter - boards", () => {
  setupTestDatabase();

  const unknownId = "507f1f77bcf86cd799439011";

  describe("POST /api/boards:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).post("/api/boards").send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it.each([
      ["title", { title: "ab" }, "Title must be at least 3 characters long"],
      [
        "icon",
        { icon: "invalid" },
        `Icon must be one of: ${BOARD_ICONS.join(", ")}`,
      ],
      [
        "background",
        { background: "invalid" },
        `Background must be one of: ${BOARD_BACKGROUNDS.join(", ")}`,
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .post("/api/boards")
          .set(authHeaders)
          .send({
            title: "Test Board",
            icon: BOARD_ICONS[0],
            background: BOARD_BACKGROUNDS[0],
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 409 when the title is already in use", async () => {
      const { user, authHeaders } = await loginTestUser();
      await createTestBoard(user._id);

      const response = await request(app)
        .post("/api/boards")
        .set(authHeaders)
        .send({
          title: "Test Board",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another board",
      });
    });

    it("- creates the board and responds with 201", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .post("/api/boards")
        .set(authHeaders)
        .send({
          title: "  New Board  ",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        status: "success",
        message: "Board added successfully",
        data: {
          id: expect.any(String),
          title: "New Board",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
          columns: [],
        },
      });
    });
  });

  describe("GET /api/boards:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).get("/api/boards");

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- returns only the boards of the logged in user, newest first", async () => {
      const { user, authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      await createTestBoard(user._id, { title: "First Board" });
      await createTestBoard(user._id, { title: "Second Board" });
      await createTestBoard(otherUser._id, { title: "Other Board" });

      const response = await request(app).get("/api/boards").set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Boards retrieved successfully",
        data: [
          {
            id: expect.any(String),
            title: "Second Board",
            icon: "icon-project",
          },
          {
            id: expect.any(String),
            title: "First Board",
            icon: "icon-project",
          },
        ],
      });
    });
  });

  describe("GET /api/boards/:boardId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app).get(`/api/boards/${unknownId}`);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- responds with 400 for an invalid board id", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .get("/api/boards/invalid")
        .set(authHeaders);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: `Board Id has an invalid format — it must be a 24-character hexadecimal string`,
      });
    });

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .get(`/api/boards/${unknownId}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 when the board belongs to another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id);

      const response = await request(app)
        .get(`/api/boards/${board._id}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- returns the board with its columns and cards", async () => {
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
        .get(`/api/boards/${board._id}`)
        .set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Board retrieved successfully",
        data: {
          id: board.id,
          title: "Test Board",
          icon: "icon-project",
          background: "bgdefault",
          columns: [
            {
              id: expect.any(String),
              title: "To Do",
              cards: [
                {
                  id: expect.any(String),
                  title: "First Card",
                  description: "First description",
                  priority: "low",
                  deadline: "2030-01-01",
                },
              ],
            },
          ],
        },
      });
    });
  });

  describe("PATCH /api/boards/:boardId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .patch(`/api/boards/${unknownId}`)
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
        {},
        "Board Id has an invalid format — it must be a 24-character hexadecimal string",
      ],
      [
        "title",
        unknownId,
        { title: "ab" },
        "Title must be at least 3 characters long",
      ],
      [
        "icon",
        unknownId,
        { icon: "invalid" },
        `Icon must be one of: ${BOARD_ICONS.join(", ")}`,
      ],
      [
        "background",
        unknownId,
        { background: "invalid" },
        `Background must be one of: ${BOARD_BACKGROUNDS.join(", ")}`,
      ],
    ])(
      "- responds with 400 for an invalid %s",
      async (_field, boardId, invalid, message) => {
        const { authHeaders } = await loginTestUser();

        const response = await request(app)
          .patch(`/api/boards/${boardId}`)
          .set(authHeaders)
          .send({
            title: "Test Board",
            icon: BOARD_ICONS[0],
            background: BOARD_BACKGROUNDS[0],
            ...invalid,
          });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({ status: "failed", message });
      },
    );

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .patch(`/api/boards/${unknownId}`)
        .set(authHeaders)
        .send({
          title: "Test Board",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not change a board of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id);

      const response = await request(app)
        .patch(`/api/boards/${board._id}`)
        .set(authHeaders)
        .send({
          title: "Hacked Board",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
        });

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const unchanged = await Board.findById(board._id);
      expect(unchanged?.title).toBe("Test Board");
    });

    it("- responds with 409 when the title is already in use by another board", async () => {
      const { user, authHeaders } = await loginTestUser();
      await createTestBoard(user._id, { title: "First Board" });
      const secondBoard = await createTestBoard(user._id, {
        title: "Second Board",
      });

      const response = await request(app)
        .patch(`/api/boards/${secondBoard._id}`)
        .set(authHeaders)
        .send({
          title: "First Board",
          icon: BOARD_ICONS[0],
          background: BOARD_BACKGROUNDS[0],
        });

      expect(response.status).toBe(409);
      expect(response.body).toEqual({
        status: "failed",
        message: "Title is already in use by another board",
      });
    });

    it("- updates the board and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .patch(`/api/boards/${board._id}`)
        .set(authHeaders)
        .send({
          title: "  Updated Board  ",
          icon: BOARD_ICONS[1],
          background: BOARD_BACKGROUNDS[1],
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Board updated successfully",
        data: {
          id: board.id,
          title: "Updated Board",
          icon: BOARD_ICONS[1],
          background: BOARD_BACKGROUNDS[1],
          columns: [],
        },
      });
    });
  });

  describe("DELETE /api/boards/:boardId:", () => {
    it("- responds with 401 when the user is not logged in", async () => {
      const response = await request(app)
        .delete(`/api/boards/${unknownId}`)
        .send({});

      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        status: "failed",
        message: "Access denied: invalid or expired session",
      });
    });

    it("- responds with 400 for an invalid board id", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .delete("/api/boards/invalid")
        .set(authHeaders);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "failed",
        message: `Board Id has an invalid format — it must be a 24-character hexadecimal string`,
      });
    });

    it("- responds with 404 when the board does not exist", async () => {
      const { authHeaders } = await loginTestUser();

      const response = await request(app)
        .delete(`/api/boards/${unknownId}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });
    });

    it("- responds with 404 and does not delete a board of another user", async () => {
      const { authHeaders } = await loginTestUser();
      const otherUser = await createTestUser({ email: "other@example.com" });
      const board = await createTestBoard(otherUser._id);

      const response = await request(app)
        .delete(`/api/boards/${board._id}`)
        .set(authHeaders);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({
        status: "failed",
        message: "Board not found",
      });

      const stillExists = await Board.findById(board._id);
      expect(stillExists).not.toBeNull();
    });

    it("- deletes the board and responds with 200", async () => {
      const { user, authHeaders } = await loginTestUser();
      const board = await createTestBoard(user._id);

      const response = await request(app)
        .delete(`/api/boards/${board._id}`)
        .set(authHeaders);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: "success",
        message: "Board deleted successfully",
        data: {
          id: board.id,
          title: "Test Board",
          icon: "icon-project",
          background: "bgdefault",
          columns: [],
        },
      });

      const deleted = await Board.findById(board._id);
      expect(deleted).toBeNull();
    });
  });
});
