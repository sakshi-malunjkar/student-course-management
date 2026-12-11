/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in and receive a JWT
 *     description: >
 *       Returns a token containing user_id, role and student_id. Wrong username and wrong password
 *       give the same 401. After 10 failed attempts per IP in 15 minutes, further attempts get 429.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           examples:
 *             admin:
 *               value: { username: admin, password: Admin@123 }
 *             student:
 *               value: { username: aarav, password: Student@123 }
 *     responses:
 *       200:
 *         description: Logged in
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     token: { type: string, example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... }
 *                     user: { $ref: '#/components/schemas/AuthUser' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get the logged-in user
 *     description: Students also get their name, email and course_id. Admins have null for those.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Current user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       example:
 *                         user_id: 2
 *                         username: aarav
 *                         role: student
 *                         student_id: 1
 *                         first_name: Aarav
 *                         last_name: Sharma
 *                         email: aarav.sharma@example.com
 *                         course_id: 1
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Student self-registration
 *     description: Public. Creates a student and a login account with role "student" in one transaction. A course must be chosen.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentRegister'
 *     responses:
 *       201:
 *         description: Registered. Log in with the new username and password.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
