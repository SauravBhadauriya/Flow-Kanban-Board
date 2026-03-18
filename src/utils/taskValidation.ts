import type { Task, ValidationResult, ColumnId, TaskPriority } from '../types/kanban';

export function validateTaskTitle(title: string): ValidationResult {
  const errors: string[] = [];
  
  if (!title || typeof title !== 'string') {
    errors.push('Title is required');
  } else {
    const trimmed = title.trim();
    if (trimmed.length === 0) {
      errors.push('Title cannot be empty');
    } else if (trimmed.length > 100) {
      errors.push('Title must be 100 characters or less');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateTaskDescription(description: string): ValidationResult {
  const errors: string[] = [];
  
  if (description && typeof description === 'string' && description.length > 500) {
    errors.push('Description must be 500 characters or less');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateColumnId(columnId: string): ValidationResult {
  const validColumns: ColumnId[] = ['todo', 'in-progress', 'done'];
  const errors: string[] = [];
  
  if (!validColumns.includes(columnId as ColumnId)) {
    errors.push('Invalid column ID');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateTaskPriority(priority: string): ValidationResult {
  const validPriorities: TaskPriority[] = ['low', 'medium', 'high'];
  const errors: string[] = [];
  
  if (priority && !validPriorities.includes(priority as TaskPriority)) {
    errors.push('Invalid priority level');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export function validateTask(task: Partial<Task>): ValidationResult {
  const errors: string[] = [];
  
  if (task.title !== undefined) {
    const titleValidation = validateTaskTitle(task.title);
    errors.push(...titleValidation.errors);
  }
  
  if (task.description !== undefined) {
    const descValidation = validateTaskDescription(task.description);
    errors.push(...descValidation.errors);
  }
  
  if (task.columnId !== undefined) {
    const columnValidation = validateColumnId(task.columnId);
    errors.push(...columnValidation.errors);
  }
  
  if (task.priority !== undefined) {
    const priorityValidation = validateTaskPriority(task.priority);
    errors.push(...priorityValidation.errors);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

export function sanitizeTaskInput(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

export function generateTaskId(): string {
  return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}