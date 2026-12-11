/**
 * @openapi
 * /api/courses:
 *   get:
 *     tags: [Courses]
 *     summary: List all courses
 *     description: Public, so the registration form can show the course dropdown.
 *     responses:
 *       200:
 *         description: All courses, ordered by name
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CourseListResponse'
 *   post:
 *     tags: [Courses]
 *     summary: Create a course (admin)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CourseCreate'
 *     responses:
 *       201:
 *         description: Course created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CourseResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *
 * /api/courses/{id}/students:
 *   get:
 *     tags: [Courses]
 *     summary: List students enrolled in a course (admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         example: 1
 *     responses:
 *       200:
 *         description: Enrolled students (empty list if none)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentListResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *
 * /api/health:
 *   get:
 *     tags: [Health]
 *     summary: Service and database status
 *     responses:
 *       200:
 *         description: API and database are up
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data: { status: ok, database: connected, timestamp: '2026-12-11T10:00:00.000Z' }
 *       503:
 *         description: Database unreachable
 *         content:
 *           application/json:
 *             example:
 *               success: false
 *               error: { code: DB_UNAVAILABLE, message: Database connection failed }
 */
