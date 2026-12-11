/**
 * @openapi
 * /api/students:
 *   get:
 *     tags: [Students]
 *     summary: List all students with course details (admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: All students; `course` is null for students without one
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentListResponse'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *   post:
 *     tags: [Students]
 *     summary: Add a student and their login account (admin)
 *     description: Runs in one transaction (sp_add_student). course_id is optional here.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentCreate'
 *     responses:
 *       201:
 *         description: Student created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *
 * /api/students/me:
 *   get:
 *     tags: [Students]
 *     summary: Get my own details and course (student)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: The logged-in student's record
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentResponse'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *
 * /api/students/{id}:
 *   get:
 *     tags: [Students]
 *     summary: Get one student (admin, or the student themselves)
 *     description: A student asking for anyone else's id gets 403.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         example: 1
 *     responses:
 *       200:
 *         description: The student
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *   put:
 *     tags: [Students]
 *     summary: Update a student, partially (admin)
 *     description: >
 *       Only the fields sent are changed; the rest keep their values. At least one field is required.
 *       Send `"course_id": null` to remove the course, or a course id to reassign.
 *       username and password cannot be changed here.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StudentUpdate'
 *           examples:
 *             changeCourse:
 *               summary: Only change the course
 *               value: { course_id: 2 }
 *             removeCourse:
 *               summary: Remove the course
 *               value: { course_id: null }
 *             contact:
 *               summary: Change phone and email
 *               value: { phone: '9111111111', email: new.email@example.com }
 *     responses:
 *       200:
 *         description: The updated student
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StudentResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *   delete:
 *     tags: [Students]
 *     summary: Delete a student (admin)
 *     description: >
 *       `restrict` (default) refuses with 409 if the student has a course.
 *       `cascade` deletes the student and their login account.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         example: 1
 *       - in: query
 *         name: mode
 *         schema: { type: string, enum: [restrict, cascade], default: restrict }
 *     responses:
 *       200:
 *         description: Deleted
 *         content:
 *           application/json:
 *             example:
 *               success: true
 *               data: { message: Student deleted }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 */
