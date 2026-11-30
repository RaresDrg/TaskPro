// *Update theme
/**
 * @swagger
 * /api/users/theme:
 *   patch:
 *     summary: Update user's theme
 *     description: >
 *       The request body must include the following required properties:
 *         - **theme**: The interface theme chosen by the user: **light**, **dark**, or **violet**
 *     tags: [User]
 *     security:
 *       - Session-Auth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["theme"]
 *             properties:
 *               theme:
 *                 $ref: '#/components/utils/theme'
 *     responses:
 *       200:
 *         description: Theme Changed Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Theme changed successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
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
 */

// *Update profile
/**
 * @swagger
 * /api/users/profile:
 *   patch:
 *     summary: Update user's profile
 *     description: >
 *       The request body (**multipart/form-data**) accepts the following properties:
 *         - **name**: A string between 3 and 50 characters
 *         - **email**: A valid email address. Required for accounts created with email and password. Accounts managed through Google cannot change their email
 *         - **profilePhoto**: Optional image file (JPEG, PNG, or WebP), up to 5 MB. If omitted, the current photo is kept
 *
 *       **Rate limit** — 10 requests / 10 minutes
 *     tags: [User]
 *     security:
 *       - Session-Auth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: ["name"]
 *             properties:
 *               name:
 *                 $ref: '#/components/utils/name'
 *               email:
 *                 $ref: '#/components/utils/email'
 *               profilePhoto:
 *                 type: string
 *                 format: binary
 *                 description: Image file (JPEG, PNG, or WebP), up to 5 MB
 *     responses:
 *       200:
 *         description: Profile Updated Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "User profile updated successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       409:
 *         $ref: '#/components/responses/DuplicateEmailError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 *       502:
 *         $ref: '#/components/responses/BadGatewayError'
 */
