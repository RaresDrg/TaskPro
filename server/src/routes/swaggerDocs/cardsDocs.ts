// *Add card
/**
 * @swagger
 * /api/boards/{boardId}/columns/{columnId}/cards:
 *   post:
 *     summary: Add a new card
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the column's cards
 *         - **description**: A string between 5 and 400 characters
 *         - **priority**: The priority level of the card: **without**, **low**, **medium**, or **high**
 *         - **deadline**: A date in **YYYY-MM-DD** format, which must be an existing calendar date and must not be in the past
 *     tags: [Cards]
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
 *             required: ["title", "description", "priority", "deadline"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/cardTitle'
 *               description:
 *                 $ref: '#/components/utils/cardDescription'
 *               priority:
 *                 $ref: '#/components/utils/priority'
 *               deadline:
 *                 $ref: '#/components/utils/deadline'
 *     responses:
 *       201:
 *         description: Card Added Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Card added successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Card"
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
 *         $ref: '#/components/responses/DuplicateCardTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Update card
/**
 * @swagger
 * /api/boards/{boardId}/columns/{columnId}/cards/{cardId}:
 *   patch:
 *     summary: Update a card
 *     description: >
 *       The request body must include the following required properties:
 *         - **title**: A string between 3 and 50 characters, unique among the column's cards
 *         - **description**: A string between 5 and 400 characters
 *         - **priority**: The priority level of the card: **without**, **low**, **medium**, or **high**
 *         - **deadline**: A date in **YYYY-MM-DD** format, which must be an existing calendar date and must not be in the past
 *     tags: [Cards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *       - $ref: '#/components/parameters/columnId'
 *       - $ref: '#/components/parameters/cardId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["title", "description", "priority", "deadline"]
 *             properties:
 *               title:
 *                 $ref: '#/components/utils/cardTitle'
 *               description:
 *                 $ref: '#/components/utils/cardDescription'
 *               priority:
 *                 $ref: '#/components/utils/priority'
 *               deadline:
 *                 $ref: '#/components/utils/deadline'
 *     responses:
 *       200:
 *         description: Card Updated Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Card updated successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Card"
 *       400:
 *         description: >
 *           Two possible cases:
 *             - Invalid board, column or card ID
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
 *           Three possible cases:
 *             - Board not found
 *             - Column not found
 *             - Card not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Board not found / Column not found / Card not found"
 *       409:
 *         $ref: '#/components/responses/DuplicateCardTitleError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Delete card
/**
 * @swagger
 * /api/boards/{boardId}/columns/{columnId}/cards/{cardId}:
 *   delete:
 *     summary: Delete a card
 *     description: Deletes the card with the given ID from the specified column of the specified board
 *     tags: [Cards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *       - $ref: '#/components/parameters/columnId'
 *       - $ref: '#/components/parameters/cardId'
 *     responses:
 *       200:
 *         description: Card Deleted Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Card deleted successfully"
 *                 data:
 *                   $ref: "#/components/schemas/Card"
 *       400:
 *         $ref: '#/components/responses/CastError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: >
 *           Three possible cases:
 *             - Board not found
 *             - Column not found
 *             - Card not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Board not found / Column not found / Card not found"
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Move card
/**
 * @swagger
 * /api/boards/{boardId}/cards/{cardId}/move:
 *   patch:
 *     summary: Move a card
 *     description: >
 *       Moves a card to a given position, either within the same column or into another column of the same board.
 *
 *
 *       The request body must include the following required properties:
 *         - **fromColumnId**: The ID of the column that currently contains the card
 *         - **toColumnId**: The ID of the column the card is moved to
 *         - **toIndex**: The zero-based position of the card in the target column
 *     tags: [Cards]
 *     security:
 *       - Session-Auth: []
 *     parameters:
 *       - $ref: '#/components/parameters/boardId'
 *       - $ref: '#/components/parameters/cardId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["fromColumnId", "toColumnId", "toIndex"]
 *             properties:
 *               fromColumnId:
 *                 $ref: '#/components/utils/columnId'
 *               toColumnId:
 *                 $ref: '#/components/utils/columnId'
 *               toIndex:
 *                 type: integer
 *                 minimum: 0
 *                 description: Zero-based position of the card in the target column
 *                 example: 0
 *     responses:
 *       200:
 *         description: Card Moved Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Card moved successfully"
 *       400:
 *         description: >
 *           Two possible cases:
 *             - Invalid board or card ID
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
 *           Four possible cases:
 *             - Board not found
 *             - Source column not found
 *             - Target column not found
 *             - Card not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: "Board not found / Source column not found / Target column not found / Card not found"
 *       409:
 *         $ref: '#/components/responses/DuplicateCardTitleOnMoveError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
