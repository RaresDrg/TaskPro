// *Add board
/**
 * @swagger
 * /api/boards:
 *   post:
 *     summary: Add a new board
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the user's boards
 *         - **icon**: One of the available board icons
 *         - **background**: One of the available board backgrounds
 *     tags: [Boards]
 *     security:
 *       - Session-Auth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["title", "icon", "background"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/boardTitle'
 *               icon:
 *                 $ref: '#/components/utils/icon'
 *               background:
 *                 $ref: '#/components/utils/background'
 *     responses:
 *       201:
 *         description: Board Added Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Board added successfully"
 *                 data:
 *                   allOf:
 *                     - $ref: "#/components/schemas/Board"
 *                   example:
 *                     id: "69fc1d8c8f04ef56a3eb4958"
 *                     title: "My Project"
 *                     icon: "icon-project"
 *                     background: "bg1"
 *                     columns: []
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       409:
 *         $ref: '#/components/responses/DuplicateBoardTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Get boards
/**
 * @swagger
 * /api/boards:
 *   get:
 *     summary: Get all boards
 *     description: >
 *       Returns the user's boards:
 *         - Sorted newest first
 *         - Each board includes only its **id**, **title**, and **icon**
 *         - An empty list if there are none
 *     tags: [Boards]
 *     security:
 *       - Session-Auth: []
 *     responses:
 *       200:
 *         description: Boards Retrieved Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Boards retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         $ref: '#/components/utils/boardId'
 *                       title:
 *                         $ref: '#/components/utils/boardTitle'
 *                       icon:
 *                         $ref: '#/components/utils/icon'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Get board
/**
 * @swagger
 * /api/boards/{boardId}:
 *   get:
 *     summary: Get a board
 *     description: Returns the full board data for the given ID
 *     tags: [Boards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *     responses:
 *       200:
 *         description: Board Retrieved Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Board retrieved successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Board"
 *       400:
 *         $ref: '#/components/responses/CastError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/BoardNotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Update board
/**
 * @swagger
 * /api/boards/{boardId}:
 *   patch:
 *     summary: Update a board
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the user's boards
 *         - **icon**: One of the available board icons
 *         - **background**: One of the available board backgrounds
 *     tags: [Boards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["title", "icon", "background"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/boardTitle'
 *               icon:
 *                 $ref: '#/components/utils/icon'
 *               background:
 *                 $ref: '#/components/utils/background'
 *     responses:
 *       200:
 *         description: Board Updated Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Board updated successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Board"
 *       400:
 *         description: >
 *           Two possible cases:
 *             - Invalid board ID
 *             - Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Invalid ID format — it must be a 24-character hexadecimal string / The required data are missing or do not meet the requirements"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/BoardNotFoundError'
 *       409:
 *         $ref: '#/components/responses/DuplicateBoardTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Delete board
/**
 * @swagger
 * /api/boards/{boardId}:
 *   delete:
 *     summary: Delete a board
 *     description: Deletes the board with the given ID
 *     tags: [Boards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *     responses:
 *       200:
 *         description: Board Deleted Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Board deleted successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Board"
 *       400:
 *         $ref: '#/components/responses/CastError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/BoardNotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
