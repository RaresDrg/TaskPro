// *Reach support
/**
 * @swagger
 * /api/support:
 *   post:
 *     summary: Send a support request
 *     description: >
 *       The request body must include the following required properties:
 *         - **comment**: A string between 10 and 400 characters describing the issue
 *
 *       **Rate limit** — 5 requests / 60 minutes
 *     tags: [Support]
 *     security:
 *       - Session-Auth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["comment"]
 *             properties:
 *               comment:
 *                 $ref: '#/components/utils/comment'
 *     responses:
 *       200:
 *         description: Support Request Received
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Support request received — check your email (including spam folder) for details"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *       502:
 *         $ref: '#/components/responses/BadGatewayError'
 */
