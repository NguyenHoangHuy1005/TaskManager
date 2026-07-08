import { Request, Response } from 'express';
import * as todoService from '../services/todo.service';
import { sendSuccess } from '../utils/ApiResponse';
import { CreateTodoDto, UpdateTodoDto, TodoQueryParams } from '../types/todo.types';

/**
 * GET /api/todos
 * GET /api/todos?search=keyword&status=active|completed|all&deadlineDate=YYYY-MM-DD
 *
 * Returns all todos (optionally filtered).
 */
export const getAll = async (req: Request, res: Response): Promise<void> => {
  const query: TodoQueryParams = {
    search: req.query.search as string | undefined,
    status: req.query.status as TodoQueryParams['status'],
    color: req.query.color as string | undefined,
    deadlineDate: req.query.deadlineDate as string | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
  };

  const todos = await todoService.getAllTodos(query);

  sendSuccess(res, 'Todos retrieved successfully', todos);
};

/**
 * GET /api/todos/:id
 *
 * Returns a single todo by id.
 */
export const getOne = async (req: Request, res: Response): Promise<void> => {
  const todo = await todoService.getTodoById(req.params.id);
  sendSuccess(res, 'Todo retrieved successfully', todo);
};

/**
 * POST /api/todos
 * Body: { title: string, description?: string }
 *
 * Creates a new todo.
 */
export const create = async (req: Request, res: Response): Promise<void> => {
  const dto: CreateTodoDto = {
    title: req.body.title,
    description: req.body.description,
    color: req.body.color,
    deadline: req.body.deadline,
    recurrence: req.body.recurrence,
  };

  const todo = await todoService.createTodo(dto);

  // 201 Created — communicates that a resource was successfully created
  sendSuccess(res, 'Todo created successfully', todo, 201);
};

/**
 * PUT /api/todos/:id
 * Body: { title?: string, description?: string, completed?: boolean }
 *
 * Fully or partially updates an existing todo.
 */
export const update = async (req: Request, res: Response): Promise<void> => {
  const dto: UpdateTodoDto = {
    title: req.body.title,
    description: req.body.description,
    completed: req.body.completed,
    color: req.body.color,
    deadline: req.body.deadline,
    recurrence: req.body.recurrence,
  };

  // Remove undefined fields so Mongoose doesn't unset existing values
  Object.keys(dto).forEach(
    (key) => dto[key as keyof UpdateTodoDto] === undefined && delete dto[key as keyof UpdateTodoDto]
  );

  const todo = await todoService.updateTodo(req.params.id, dto);
  sendSuccess(res, 'Todo updated successfully', todo);
};

/**
 * DELETE /api/todos/:id
 *
 * Permanently removes a todo.
 */
export const remove = async (req: Request, res: Response): Promise<void> => {
  await todoService.deleteTodo(req.params.id);
  sendSuccess(res, 'Todo deleted successfully');
};

/**
 * PATCH /api/todos/:id/toggle
 *
 * Flips the completed status of a todo.
 */
export const toggle = async (req: Request, res: Response): Promise<void> => {
  const todo = await todoService.toggleTodo(req.params.id);
  const status = todo.completed ? 'completed' : 'marked as active';
  sendSuccess(res, `Todo ${status}`, todo);
};

/**
 * DELETE /api/todos/:id/instance
 * Body: { date: string, mode?: 'single' | 'forward' | 'all' }
 */
export const removeInstance = async (req: Request, res: Response): Promise<void> => {
  const { date, mode } = req.body;
  const todo = await todoService.removeTodoInstance(req.params.id, date, mode);
  // mode='all' deletes the parent and returns null — still a successful operation
  sendSuccess(res, 'Todo instance removed successfully', todo ?? null);
};

/**
 * POST /api/todos/:id/instance
 * Body: { date: string, mode?: 'single' | 'forward' | 'all', title?: string, ... }
 */
export const updateInstance = async (req: Request, res: Response): Promise<void> => {
  const { date, mode, ...updateData } = req.body;
  const dto: UpdateTodoDto = {
    title: updateData.title,
    description: updateData.description,
    completed: updateData.completed,
    color: updateData.color,
    deadline: updateData.deadline,
    recurrence: updateData.recurrence,
  };
  
  Object.keys(dto).forEach(
    (key) => dto[key as keyof UpdateTodoDto] === undefined && delete dto[key as keyof UpdateTodoDto]
  );

  const todo = await todoService.createTodoInstance(req.params.id, date, dto, mode);
  sendSuccess(res, 'Todo instance updated successfully', todo, 201);
};
