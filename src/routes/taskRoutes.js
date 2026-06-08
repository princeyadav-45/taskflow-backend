const router = require('express').Router();
const { body } = require('express-validator');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: CRUD for tasks (JWT required)
 */

const taskValidators = [
  body('name').trim().notEmpty().withMessage('Task name required.').escape(),
  body('priority').optional().isIn(['low','medium','high']).withMessage('Priority: low | medium | high'),
];

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: Get tasks (own; admin gets all)
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Array of tasks }
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:     { type: string }
 *               priority: { type: string, enum: [low, medium, high] }
 *     responses:
 *       201: { description: Task created }
 */
router.route('/').get(protect, getTasks).post(protect, taskValidators, createTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get single task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 */
router.route('/:id')
  .get(protect, getTask)
  .put(protect, [
    body('name').optional().trim().notEmpty().escape(),
    body('priority').optional().isIn(['low','medium','high']),
    body('done').optional().isBoolean(),
  ], updateTask)
  .delete(protect, deleteTask);

module.exports = router;
