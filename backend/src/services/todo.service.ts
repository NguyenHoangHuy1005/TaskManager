import Todo from '../models/Todo';
import { AppError } from '../utils/AppError';
import {
  ITodo,
  CreateTodoDto,
  UpdateTodoDto,
  PaginatedTodoResponse,
  TodoQueryParams,
  TodoSummaryCounts,
} from '../types/todo.types';

/**
 * Fetches all todos with optional search and status filtering.
 */
export const getAllTodos = async (
  params: TodoQueryParams
): Promise<PaginatedTodoResponse> => {
  const { search, status, color, deadlineDate, page = 1, limit = 10 } = params;
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const baseFilter: Record<string, unknown> = {};

  if (search && search.trim()) {
    baseFilter.title = { $regex: search.trim(), $options: 'i' };
  }

  if (color) {
    baseFilter.color = color;
  }

  if (deadlineDate) {
    const startDate = new Date(`${deadlineDate}T00:00:00.000Z`);
    const endDate = new Date(`${deadlineDate}T00:00:00.000Z`);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    baseFilter.deadline = { $gte: startDate, $lt: endDate };
  }

  const listFilter: Record<string, unknown> = { ...baseFilter };

  if (status === 'active') {
    listFilter.completed = false;
  } else if (status === 'completed') {
    listFilter.completed = true;
  } else if (status === 'overdue') {
    listFilter.completed = false;
    listFilter.deadline = { $ne: null, $lt: todayStart };
  }

  const skip = (page - 1) * limit;

  const [result, summaryResult] = await Promise.all([
    Todo.aggregate([
      { $match: listFilter },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          items: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: 'count' }],
        },
      },
    ]),
    Todo.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: null,
          all: { $sum: 1 },
          active: {
            $sum: { $cond: [{ $eq: ['$completed', false] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$completed', true] }, 1, 0] },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$completed', false] },
                    { $ne: ['$deadline', null] },
                    { $lt: ['$deadline', todayStart] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const [listResult] = result;
  const [summaryDoc] = summaryResult;

  const totalItems = listResult?.totalCount?.[0]?.count ?? 0;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
  const summary: TodoSummaryCounts = summaryDoc
    ? {
        all: summaryDoc.all ?? 0,
        active: summaryDoc.active ?? 0,
        completed: summaryDoc.completed ?? 0,
        overdue: summaryDoc.overdue ?? 0,
      }
    : { all: 0, active: 0, completed: 0, overdue: 0 };

  return {
    items: (listResult?.items ?? []) as ITodo[],
    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    summary,
  };
};

/**
 * Finds a single todo by its MongoDB ObjectId.
 */
export const getTodoById = async (id: string): Promise<ITodo> => {
  const todo = await Todo.findById(id);
  if (!todo) throw new AppError('Todo not found', 404);
  return todo;
};

/**
 * Creates a new todo.
 */
export const createTodo = async (dto: CreateTodoDto): Promise<ITodo> => {
  const todo = await Todo.create({
    title: dto.title.trim(),
    description: dto.description ?? '',
    completed: false,
    color: dto.color ?? '#0ea5e9',
    deadline: dto.deadline ?? null,
    recurrence: dto.recurrence ?? 'none',
  });
  return todo;
};

/**
 * Updates an existing todo with partial data (PATCH semantics).
 */
export const updateTodo = async (id: string, dto: UpdateTodoDto): Promise<ITodo> => {
  await getTodoById(id); // verify existence → clean 404

  const updatePayload: UpdateTodoDto = {
    ...dto,
    title: dto.title ? dto.title.trim() : dto.title,
  };

  const updated = await Todo.findByIdAndUpdate(
    id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  );

  if (!updated) throw new AppError('Todo not found', 404);
  return updated;
};

/**
 * Permanently deletes a todo.
 */
export const deleteTodo = async (id: string): Promise<void> => {
  const todo = await Todo.findByIdAndDelete(id);
  if (!todo) throw new AppError('Todo not found', 404);
};

/**
 * Toggles the `completed` field.
 */
export const toggleTodo = async (id: string): Promise<ITodo> => {
  const todo = await getTodoById(id);
  const updated = await Todo.findByIdAndUpdate(
    id,
    { $set: { completed: !todo.completed } },
    { new: true }
  );
  if (!updated) throw new AppError('Todo not found', 404);
  return updated;
};

/**
 * Removes a specific instance (or series) of a recurring task.
 *
 * mode='single'  → add dateStr to exceptionDates (that day disappears)
 * mode='forward' → set recurrenceEndDate = day before dateStr (series ends)
 * mode='all'     → permanently delete the parent record
 */
export const removeTodoInstance = async (
  id: string,
  dateStr: string,
  mode: 'single' | 'forward' | 'all' = 'single'
): Promise<ITodo | null> => {
  if (mode === 'all') {
    await deleteTodo(id);
    return null;
  }

  const todo = await getTodoById(id);

  if (mode === 'forward') {
    // Set end date to the day before the target date
    const d = new Date(dateStr);
    d.setDate(d.getDate() - 1);
    todo.recurrenceEndDate = d;
    await todo.save();
    return todo;
  }

  // mode='single': add to exception list
  if (!todo.exceptionDates.includes(dateStr)) {
    todo.exceptionDates.push(dateStr);
    await todo.save();
  }
  return todo;
};

/**
 * Edits a specific instance (or series) of a recurring task.
 *
 * mode='single'  → mark dateStr as exception on parent, create standalone copy for that day
 * mode='forward' → end parent series day before, create new series from dateStr
 * mode='all'     → update the parent record directly (affects all occurrences)
 */
export const createTodoInstance = async (
  id: string,
  dateStr: string,
  dto: UpdateTodoDto,
  mode: 'single' | 'forward' | 'all' = 'single'
): Promise<ITodo> => {
  // mode='all': just patch the parent
  if (mode === 'all') {
    return updateTodo(id, dto);
  }

  const parentTodo = await getTodoById(id);

  if (mode === 'forward') {
    // Terminate the parent series the day before
    const cutoff = new Date(dateStr);
    cutoff.setDate(cutoff.getDate() - 1);
    parentTodo.recurrenceEndDate = cutoff;
    await parentTodo.save();

    // Determine the deadline for the new series.
    // If the user provided a new deadline we respect it, otherwise carry forward
    // the time portion from the parent but use the clicked date.
    let newDeadline: Date | null = null;
    if (dto.deadline !== undefined) {
      newDeadline = dto.deadline;
    } else if (parentTodo.deadline) {
      const pd = new Date(parentTodo.deadline);
      const nd = new Date(dateStr);
      nd.setHours(pd.getHours(), pd.getMinutes(), pd.getSeconds(), 0);
      newDeadline = nd;
    } else {
      newDeadline = new Date(dateStr);
    }

    const newTodo = await Todo.create({
      title: dto.title ? dto.title.trim() : parentTodo.title,
      description: dto.description !== undefined ? dto.description : parentTodo.description,
      completed: false,
      color: dto.color !== undefined ? dto.color : parentTodo.color,
      deadline: newDeadline,
      recurrence: dto.recurrence !== undefined ? dto.recurrence : parentTodo.recurrence,
      recurrenceEndDate: null,
      exceptionDates: [],
    });
    return newTodo;
  }

  // mode='single': make that day an exception on parent, create one-off copy
  if (!parentTodo.exceptionDates.includes(dateStr)) {
    parentTodo.exceptionDates.push(dateStr);
    await parentTodo.save();
  }

  // Determine the deadline for the standalone copy
  let instanceDeadline: Date | null = null;
  if (dto.deadline !== undefined) {
    instanceDeadline = dto.deadline;
  } else if (parentTodo.deadline) {
    const pd = new Date(parentTodo.deadline);
    const nd = new Date(dateStr);
    nd.setHours(pd.getHours(), pd.getMinutes(), pd.getSeconds(), 0);
    instanceDeadline = nd;
  } else {
    instanceDeadline = new Date(dateStr);
  }

  const newTodo = await Todo.create({
    title: dto.title ? dto.title.trim() : parentTodo.title,
    description: dto.description !== undefined ? dto.description : parentTodo.description,
    completed: dto.completed !== undefined ? dto.completed : false,
    color: dto.color !== undefined ? dto.color : parentTodo.color,
    deadline: instanceDeadline,
    recurrence: 'none', // standalone — never recurs
    recurrenceEndDate: null,
    exceptionDates: [],
  });

  return newTodo;
};
