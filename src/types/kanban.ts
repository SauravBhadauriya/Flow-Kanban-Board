export type ColumnId = 'todo' | 'in-progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: TaskPriority;
  createdAt: number;
  updatedAt: number;
  tags: string[];
}

export interface Column {
  id: ColumnId;
  title: string;
  description: string;
  color: string;
  limit?: number;
  tasks: Task[];
}

export interface KanbanState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  lastSaved: number | null;
}

export type TaskAction =
  | { type: 'ADD_TASK'; payload: { title: string; description: string; columnId: ColumnId; priority?: TaskPriority; tags?: string[] } }
  | { type: 'DELETE_TASK'; payload: { taskId: string } }
  | { type: 'MOVE_TASK'; payload: { taskId: string; targetColumnId: ColumnId } }
  | { type: 'UPDATE_TASK'; payload: { taskId: string; updates: Partial<Omit<Task, 'id' | 'createdAt'>> } }
  | { type: 'LOAD_TASKS'; payload: { tasks: Task[] } }
  | { type: 'SET_LOADING'; payload: { isLoading: boolean } }
  | { type: 'SET_ERROR'; payload: { error: string | null } }
  | { type: 'SET_LAST_SAVED'; payload: { timestamp: number } }
  | { type: 'BULK_DELETE'; payload: { taskIds: string[] } }
  | { type: 'CLEAR_COLUMN'; payload: { columnId: ColumnId } };

export interface StorageService {
  save: (tasks: Task[]) => Promise<void>;
  load: () => Promise<Task[]>;
  clear: () => Promise<void>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}
