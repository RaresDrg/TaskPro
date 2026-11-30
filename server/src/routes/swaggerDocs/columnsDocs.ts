// *Add column
/**
 * @swagger
 * /api/boards/{boardId}/columns:
 *   post:
 *     summary: Add a new column
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the board's columns
 *     tags: [Columns]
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
 *             required: ["title"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/columnTitle'
 *     responses:
 *       201:
 *         description: Column Added Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Column added successfully"
 *                 data:
 *                   allOf:
 *                     - $ref: "#/components/schemas/Column"
 *                   example:
 *                     id: "69fc1d8c8f04ef56a3eb4959"
 *                     title: "To Do"
 *                     cards: []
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
 *         $ref: '#/components/responses/DuplicateColumnTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Update column
/**
 * @swagger
 * /api/boards/{boardId}/columns/{columnId}:
 *   patch:
 *     summary: Update a column
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the board's columns
 *     tags: [Columns]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *       - $ref: '#/components/parameters/columnId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["title"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/columnTitle'
 *     responses:
 *       200:
 *         description: Column Updated Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Column updated successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Column"
 *       400:
 *         description: >
 *           Two possible cases:
 *             - Invalid board or column ID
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
 *         description: >
 *           Two possible cases:
 *             - Board not found
 *             - Column not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Board not found / Column not found"
 *       409:
 *         $ref: '#/components/responses/DuplicateColumnTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Delete column
/**
 * @swagger
 * /api/boards/{boardId}/columns/{columnId}:
 *   delete:
 *     summary: Delete a column
 *     description: Deletes the column with the given ID from the specified board
 *     tags: [Columns]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *       - $ref: '#/components/parameters/columnId'
 *     responses:
 *       200:
 *         description: Column Deleted Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Column deleted successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Column"
 *       400:
 *         $ref: '#/components/responses/CastError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: >
 *           Two possible cases:
 *             - Board not found
 *             - Column not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Board not found / Column not found"
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
