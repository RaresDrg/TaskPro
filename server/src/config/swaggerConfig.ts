import swaggerJsdoc from "swagger-jsdoc";
import { fileURLToPath } from "url";
import { SERVER_URL, IN_DEVELOPMENT } from "./envConfig.js";
import {
  AUTH_METHODS,
  THEMES,
  BOARD_ICONS,
  BOARD_BACKGROUNDS,
  CARD_PRIORITIES,
  JSON_BODY_LIMIT,
} from "../constants/index.js";

function createErrorResponse(description: string, message: string) {
  return {
    description,
    content: {
      "application/json": {
        schema: {
          type: "object",
          properties: {
            status: { $ref: "#/components/utils/failedStatus" },
            message: { type: "string", example: message },
          },
        },
      },
    },
  };
}

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TaskPro API",
      version: "1.0.0",
      description: `<hr>
        <div>
          <span>
            <b>Overview:</b> Protected endpoints require authentication, which is established after successful response from: <b>register</b>, <b>login</b>, <b>update-password</b>, or <b>Google Auth</b>. Once authenticated, the server issues:
          </span>
          <ol>
            <li>
              <span>
                <b>A pair of secure, HTTP-only cookies</b> containing authentication tokens:
              </span>
              <br>
              <span>
                — accessToken: expires in 15 minutes
              </span>
              <br>
              <span>
                — refreshToken: expires in 24 hours
              </span>
              <br>
              <span>
                <b>* Important</b>: client requests must be sent with <b>"credentials: true"</b> enabled in order for these cookies to be stored automatically
              </span>
            </li>
            <br>
            <li>
              <span>
                <b>Session ID</b>
              </span>
              <br>
              <span>
                — It is returned in response headers as <b>"session-id"</b>
              </span>
              <br>
              <span>
                <b>* Important</b>: It must be included in subsequent requests as: "Authorization: <b>Bearer &lt;session-id&gt;</b>"
              </span>
            </li>
          </ol>
        </div>
        <br>
        <div>
          <span>
            <b>Google Auth:</b> The Google sign-in flow takes place in two phases:
          </span>
          <ol>
            <li>
              <b>Redirect</b>
              <br>
              <span>
                — In order to initialize this process, the client must redirect the browser to: <b><i>"${SERVER_URL}/api/auth/google"</i></b>, to trigger the official Google sign-in screen
              </span>
              <br>
              <span>
                — After the user selects an account and completes sign-in, the server responds by redirecting back to the client with either: 
              </span>
              <br>
              <ul>
                <li>
                  <b>Success:</b> a temporary, one-time validation token <b>(15 min)</b> in the query string: <b><i>"...?googleAuthSuccess=&lt;validationToken&gt;"</i></b>
                </li>
                <li>
                  <b>Failure:</b> an error reason in the query string: <b><i>"...?googleAuthFailed=&lt;reason&gt;"</i></b>, where the reason is either <b>invalid-authentication</b> (sign-in failed) or <b>too-many-requests</b> (rate limit exceeded: <b>10 req / 15 min</b>)
                </li>
              </ul>
            </li>
            <br>
            <li>
              <b>Finalize</b>
              <br>
              <span>
                — Once Phase 1 has been completed successfully, the client must extract the <b>validation token</b> from the query string and use it as described in the <b>"Auth"</b> routes section below
              </span>
            </li>
          </ol>
        </div>
        <br>
        <div>
          <span>
            <b>Base URL</b>
            <span>—</span>
            <a href='${SERVER_URL}'>${SERVER_URL}</a>
          </span>
        </div>    
      `,
    },
    servers: [{ url: SERVER_URL, description: "Base URL" }],
    tags: [
      { name: "Status" },
      { name: "Auth" },
      { name: "User" },
      { name: "Support" },
      { name: "Boards" },
      { name: "Columns" },
      { name: "Cards" },
    ],
    components: {
      utils: {
        User: {
          type: "object",
          properties: {
            authMethod: { $ref: "#/components/utils/authMethod" },
            theme: { $ref: "#/components/utils/theme" },
            name: { $ref: "#/components/utils/name" },
            email: { $ref: "#/components/utils/email" },
            profilePhotoID: { $ref: "#/components/utils/profilePhotoID" },
          },
        },
        Board: {
          type: "object",
          properties: {
            id: { $ref: "#/components/utils/boardId" },
            title: { $ref: "#/components/utils/boardTitle" },
            icon: { $ref: "#/components/utils/icon" },
            background: { $ref: "#/components/utils/background" },
            columns: { $ref: "#/components/utils/columns" },
          },
        },
        Column: {
          type: "object",
          properties: {
            id: { $ref: "#/components/utils/columnId" },
            title: { $ref: "#/components/utils/columnTitle" },
            cards: { $ref: "#/components/utils/cards" },
          },
        },
        Card: {
          type: "object",
          properties: {
            id: { $ref: "#/components/utils/cardId" },
            title: { $ref: "#/components/utils/cardTitle" },
            description: { $ref: "#/components/utils/cardDescription" },
            priority: { $ref: "#/components/utils/priority" },
            deadline: { $ref: "#/components/utils/deadline" },
          },
        },
        name: {
          type: "string",
          description: "Full name of the user",
          minLength: 3,
          maxLength: 50,
          example: "John Doe",
        },
        email: {
          type: "string",
          description: "A unique email address",
          format: "email",
          example: "johndoe@example.com",
        },
        password: {
          type: "string",
          description: `The password must be between 8 and 50 characters long, including at least one uppercase, one lowercase, and one digit.`,
          minLength: 8,
          maxLength: 50,
          pattern: "^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])",
          example: "Password123",
        },
        authMethod: {
          type: "string",
          description: `How the account was created: with email and password, or through Google Sign-In. Cannot be changed afterwards`,
          enum: [...AUTH_METHODS],
          example: "local",
        },
        theme: {
          type: "string",
          description: "The interface theme selected by the user",
          enum: [...THEMES],
          default: "violet",
        },
        profilePhotoID: {
          type: "string",
          description: `Identifier of the user's profile photo, or null if the user has none`,
          default: null,
        },
        boardId: {
          type: "string",
          description: `Unique identifier of the board (24-character hexadecimal string)`,
          example: "69fc1d8c8f04ef56a3eb4958",
        },
        boardTitle: {
          type: "string",
          description: `Title of the board. Must be unique among the user's boards`,
          minLength: 3,
          maxLength: 50,
          example: "My Project",
        },
        icon: {
          type: "string",
          description: "Icon chosen for the board",
          enum: [...BOARD_ICONS],
          example: "icon-project",
        },
        background: {
          type: "string",
          description: "Background chosen for the board",
          enum: [...BOARD_BACKGROUNDS],
          example: "bg1",
        },
        columnId: {
          type: "string",
          description: `Unique identifier of the board's column (24-character hexadecimal string)`,
          example: "69fc1d8c8f04ef56a3eb4959",
        },
        columnTitle: {
          type: "string",
          description: "Title of the column. Must be unique within the board",
          minLength: 3,
          maxLength: 50,
          example: "To Do",
        },
        cardId: {
          type: "string",
          description: `Unique identifier of the card (24-character hexadecimal string)`,
          example: "69fc1d8c8f04ef56a3eb495a",
        },
        cardTitle: {
          type: "string",
          description: "Title of the card. Must be unique within the column",
          minLength: 3,
          maxLength: 50,
          example: "Write unit tests",
        },
        cardDescription: {
          type: "string",
          description: "Description of the card",
          minLength: 5,
          maxLength: 400,
          example: "Cover the main API routes with unit tests",
        },
        priority: {
          type: "string",
          description: "Priority level of the card",
          enum: [...CARD_PRIORITIES],
          example: "medium",
        },
        deadline: {
          type: "string",
          format: "date",
          description: `Deadline of the card, in YYYY-MM-DD format. Must be an existing calendar date and must not be in the past`,
          pattern: "^\\d{4}-\\d{2}-\\d{2}$",
          example: "2027-03-15",
        },
        columns: {
          type: "array",
          description: "List of the board's columns",
          items: { $ref: "#/components/utils/Column" },
        },
        cards: {
          type: "array",
          description: "List of the cards in this column",
          items: { $ref: "#/components/utils/Card" },
        },
        comment: {
          type: "string",
          description: `Message describing the issue or question sent to support`,
          minLength: 10,
          maxLength: 400,
          example: "I can't update my profile photo, the upload keeps failing",
        },
        failedStatus: {
          type: "string",
          example: "failed",
        },
        successStatus: {
          type: "string",
          example: "success",
        },
        validationToken: {
          type: "string",
          description: `A one-time validation token used to authorize sensitive account actions. Expires in 15 minutes.`,
          example: `9f2c4e7a1b8d3f60a5c7e2d94b1a8f3c6e0d5b7a2c4f19e8d3a6b0c5f7e1d24b`,
        },
        authHeaders: {
          "session-id": {
            description: `Session ID — send it as "Authorization: Bearer <session-id>" on subsequent protected requests`,
            schema: { type: "string" },
          },
          "Set-Cookie": {
            description: "accessToken (15 min) and refreshToken (24 h) cookies",
            schema: { type: "string" },
          },
        },
      },
      schemas: {
        User: { $ref: "#/components/utils/User" },
        Board: { $ref: "#/components/utils/Board" },
        Column: { $ref: "#/components/utils/Column" },
        Card: { $ref: "#/components/utils/Card" },
      },
      securitySchemes: {
        "Session-Auth": {
          type: "http",
          scheme: "bearer",
          bearerFormat: "SessionID",
          description: `Enter the session-id value here. Swagger will send it as Bearer automatically.`,
        },
      },
      responses: {
        ValidationSessionError: createErrorResponse(
          "Invalid Validation Token",
          "The provided validation token is invalid or has expired",
        ),
        ValidationError: createErrorResponse(
          "Validation Error",
          "The required data are missing or do not meet the requirements",
        ),
        CastError: createErrorResponse(
          "Invalid ID format",
          "Invalid ID format — it must be a 24-character hexadecimal string",
        ),
        UnauthorizedError: createErrorResponse(
          "Unauthorized Access",
          "Access denied: invalid or expired session",
        ),
        ForbiddenError: createErrorResponse(
          "Forbidden",
          "You do not have permission to perform this action",
        ),
        BoardNotFoundError: createErrorResponse(
          "Board Not Found",
          "Board not found",
        ),
        UserNotFoundError: createErrorResponse(
          "User Not Found",
          "There is no account associated with this email address",
        ),
        DuplicateCardTitleOnMoveError: createErrorResponse(
          "Conflict",
          "A card with the same title already exists in the target column",
        ),
        DuplicateCardTitleError: createErrorResponse(
          "Conflict",
          "Title is already in use by another card in this column",
        ),
        DuplicateColumnTitleError: createErrorResponse(
          "Conflict",
          "Title is already in use by another column",
        ),
        DuplicateBoardTitleError: createErrorResponse(
          "Conflict",
          "Title is already in use by another board",
        ),
        DuplicateEmailError: createErrorResponse(
          "Conflict",
          "Email address is already in use by another account",
        ),
        PayloadTooLargeError: createErrorResponse(
          "Payload Too Large",
          `Payload too large — maximum allowed is ${JSON_BODY_LIMIT}`,
        ),
        UnsupportedMediaTypeError: createErrorResponse(
          "Unsupported Media Type",
          "Unsupported Media Type — only application/json is allowed",
        ),
        RateLimitError: createErrorResponse(
          "Too Many Requests",
          "Too many requests — try again later",
        ),
        InternalServerError: createErrorResponse(
          "Internal Server Error",
          "We're experiencing technical difficulties. Please try again later",
        ),
        BadGatewayError: createErrorResponse(
          "Bad Gateway",
          "We're experiencing issues with an external service. Please try again later",
        ),
      },
      parameters: {
        boardId: {
          in: "path",
          name: "boardId",
          required: true,
          description: "ID of the board (24-character hexadecimal string)",
          schema: { $ref: "#/components/utils/boardId" },
        },
        columnId: {
          in: "path",
          name: "columnId",
          required: true,
          description: "ID of the column (24-character hexadecimal string)",
          schema: { $ref: "#/components/utils/columnId" },
        },
        cardId: {
          in: "path",
          name: "cardId",
          required: true,
          description: "ID of the card (24-character hexadecimal string)",
          schema: { $ref: "#/components/utils/cardId" },
        },
      },
    },
  },
  apis: [
    fileURLToPath(
      new URL(
        `../routes/swaggerDocs/*.${IN_DEVELOPMENT ? "ts" : "js"}`,
        import.meta.url,
      ),
    ).replace(/\\/g, "/"),
  ],
});

export default swaggerSpec;
