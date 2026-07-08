import { Schema, model } from 'mongoose';
import { ITodo } from '../types/todo.types';

/**
 * Todo Mongoose schema.
 *
 * Validation rules (per spec):
 *  - title:            required, trimmed, 1–99 characters
 *  - description:      optional, trimmed, max 500 characters
 *  - completed:        boolean, defaults to false
 *  - color:            hex string, defaults to #0ea5e9
 *  - deadline:         nullable date, defaults to null — any date allowed (past or future)
 *  - recurrence:       enum string, defaults to 'none'
 *  - exceptionDates:   array of string YYYY-MM-DD
 *  - recurrenceEndDate: nullable date, used to terminate a recurring series
 */
const todoSchema = new Schema<ITodo>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title must be at least 1 character'],
      maxlength: [99, 'Title cannot exceed 99 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    color: {
      type: String,
      default: '#0ea5e9',
    },
    deadline: {
      type: Date,
      default: null,
      // No past-date restriction — users may log historical or recurring tasks
    },
    recurrence: {
      type: String,
      enum: ['none', 'daily', 'weekly', 'monthly', 'annually', 'weekday'],
      default: 'none',
    },
    exceptionDates: {
      type: [String],
      default: [],
    },
    recurrenceEndDate: {
      type: Date,
      default: null,
    },
  },
  {
    // Automatically manages createdAt and updatedAt fields
    timestamps: true,
    // Remove __v (version key) from responses — not useful to the client
    versionKey: false,
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
todoSchema.index({ title: 'text' });
todoSchema.index({ completed: 1, createdAt: -1 });
todoSchema.index({ color: 1, createdAt: -1 });

const Todo = model<ITodo>('Todo', todoSchema);

export default Todo;
