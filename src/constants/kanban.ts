import type { ColumnId, Column } from '../types/kanban';

export const COLUMN_CONFIG: Record<ColumnId, Omit<Column, 'tasks'>> = {
  'todo': {
    id: 'todo',
    title: 'To Do',
    description: 'Tasks that need to be started',
    color: 'blue',
    limit: undefined
  },
  'in-progress': {
    id: 'in-progress',
    title: 'In Progress',
    description: 'Tasks currently being worked on',
    color: 'amber',
    limit: 3 // WIP limit for better workflow
  },
  'done': {
    id: 'done',
    title: 'Done',
    description: 'Completed tasks',
    color: 'green',
    limit: undefined
  }
};

export const COLUMN_ORDER: ColumnId[] = ['todo', 'in-progress', 'done'];

export const PRIORITY_CONFIG = {
  low: {
    label: 'Low',
    color: 'gray',
    icon: '⬇️'
  },
  medium: {
    label: 'Medium',
    color: 'blue',
    icon: '➡️'
  },
  high: {
    label: 'High',
    color: 'red',
    icon: '⬆️'
  }
} as const;

export const APP_CONFIG = {
  name: 'Flow Kanban Board',
  description: 'Drag tasks between columns to organize your workflow',
  version: '1.0.0',
  maxTasksPerColumn: 50,
  autoSaveDelay: 1000,
  maxTitleLength: 100,
  maxDescriptionLength: 500,
  maxTagsPerTask: 5
} as const;

export const KEYBOARD_SHORTCUTS = {
  ADD_TASK: 'n',
  SEARCH: '/',
  ESCAPE: 'Escape'
} as const;