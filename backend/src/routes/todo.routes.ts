import { Router } from 'express';
import * as todoController from '../controllers/todo.controller';
import { validateRequest } from '../middleware/validateRequest';
import {
  createTodoBodySchema,
  todoIdParamsSchema,
  todoQuerySchema,
  updateTodoBodySchema,
} from '../validators/todo.validators';

const router = Router();

/**
 * Todo REST API Routes
 *
 * Base path: /api/todos (mounted in app.ts)
 *
 * GET    /api/todos              → get all (with optional ?search=&status=)
 * GET    /api/todos/:id          → get one by id
 * POST   /api/todos              → create new todo
 * PUT    /api/todos/:id          → update todo
 * DELETE /api/todos/:id          → delete todo
 * PATCH  /api/todos/:id/toggle   → toggle completed status
 */

// Collection routes
router
  .route('/')
  .get(validateRequest({ query: todoQuerySchema }), todoController.getAll)
  .post(validateRequest({ body: createTodoBodySchema }), todoController.create);

// Toggle route — defined BEFORE /:id to avoid "toggle" being parsed as an id
router.patch(
  '/:id/toggle',
  validateRequest({ params: todoIdParamsSchema }),
  todoController.toggle
);

// Instance routes
router
  .route('/:id/instance')
  .post(validateRequest({ params: todoIdParamsSchema }), todoController.updateInstance)
  .delete(validateRequest({ params: todoIdParamsSchema }), todoController.removeInstance);


// Single resource routes
router
  .route('/:id')
  .get(validateRequest({ params: todoIdParamsSchema }), todoController.getOne)
  .put(
    validateRequest({ params: todoIdParamsSchema, body: updateTodoBodySchema }),
    todoController.update
  )
  .delete(validateRequest({ params: todoIdParamsSchema }), todoController.remove);

export default router;
