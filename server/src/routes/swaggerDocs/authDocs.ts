// *Register
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     description: >
 *       The request body must include the following required properties:
 *         - **name**: A string between 3 and 50 characters
 *         - **email**: A valid email address
 *         - **password**: A string between 8 and 50 characters, including at least one uppercase, one lowercase, and one digit
 *
 *       **Rate limit** — 5 requests / 10 minutes
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["name", "email", "password"]
 *             properties:
 *               name:
 *                 $ref: '#/components/utils/name'
 *               email:
 *                 $ref: '#/components/utils/email'
 *               password:
 *                 $ref: '#/components/utils/password'
 *     responses:
 *       201:
 *         description: User Registered Successfully
 *         headers:
 *           $ref: '#/components/utils/authHeaders'
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "User created successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         $ref: '#/components/responses/DuplicateEmailError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Login
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in an existing account
 *     description: >
 *       The request body must include the following required properties:
 *         - **email**: The account's email address
 *         - **password**: The account's password
 *
 *       **Rate limit** — 10 requests / 15 minutes
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["email", "password"]
 *             properties:
 *               email:
 *                 $ref: '#/components/utils/email'
 *               password:
 *                 $ref: '#/components/utils/password'
 *     responses:
 *       200:
 *         description: Logged In Successfully
 *         headers:
 *           $ref: '#/components/utils/authHeaders'
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Logged in successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
 *       400:
 *         description: >
 *           Two possible cases:
 *             - Validation error
 *             - Wrong password
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/failedStatus"
 *                 message:
 *                   type: string
 *                   example: The required data are missing or do not meet the requirements / Password is wrong
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/UserNotFoundError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Log out
/**
 * @swagger
 * /api/auth/logout:
 *   delete:
 *     summary: Log out user
 *     description: Ends the user's authentication session and clears access/refresh tokens from cookies
 *     tags: [Auth]
 *     security:
 *       - Session-Auth: []
 *     responses:
 *       200:
 *         description: Logged Out Successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Logged out successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Forgot password
/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Send password reset email
 *     description: >
 *       The request body must include the following required properties:
 *         - **email**: The account's email address
 *
 *       **Rate limit** — 5 requests / 30 minutes
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["email"]
 *             properties:
 *               email:
 *                 $ref: '#/components/utils/email'
 *     responses:
 *       200:
 *         description: Password Reset Email Sent
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Request received — check your email (including spam folder) for further instructions"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/UserNotFoundError'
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

// *Update password
/**
 * @swagger
 * /api/auth/update-password:
 *   patch:
 *     summary: Reset password
 *     description: >
 *       The request body must include the following required properties:
 *         - **validationToken**: The one-time token received by email, as a query parameter in the link sent by the **forgot-password** endpoint
 *         - **password**: The new password — a string between 8 and 50 characters, including at least one uppercase, one lowercase, and one digit
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["validationToken", "password"]
 *             properties:
 *               validationToken:
 *                 $ref: '#/components/utils/validationToken'
 *               password:
 *                 $ref: '#/components/utils/password'
 *     responses:
 *       200:
 *         description: Password Changed Successfully
 *         headers:
 *           $ref: '#/components/utils/authHeaders'
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Password changed successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/ValidationSessionError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */

// *Google auth
/**
 * @swagger
 * /api/auth/google/finalize:
 *   post:
 *     summary: Google Auth — Phase 2
 *     description: >
 *       Finalize the **Google sign-in** process using **validation token**, from Phase 1 (**see **Overview** above*)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: ["validationToken"]
 *             properties:
 *               validationToken:
 *                 $ref: '#/components/utils/validationToken'
 *     responses:
 *       200:
 *         description: Logged In Successfully
 *         headers:
 *           $ref: '#/components/utils/authHeaders'
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   $ref: "#/components/utils/successStatus"
 *                 message:
 *                   type: string
 *                   example: "Logged in successfully"
 *                 data:
 *                   $ref: "#/components/schemas/User"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/ValidationSessionError'
 *       413:
 *         $ref: '#/components/responses/PayloadTooLargeError'
 *       415:
 *         $ref: '#/components/responses/UnsupportedMediaTypeError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
