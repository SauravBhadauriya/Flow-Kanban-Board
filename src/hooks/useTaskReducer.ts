import { useReducer, useEffect, useCallback } from 'react';
import type { Task, TaskAction, KanbanState } from '../types/kanban';
import { storageService } from '../services/storageService';
import { validateTask, generateTaskId, sanitizeTaskInput } from '../utils/taskValidation';
import { APP_CONFIG } from '../constants/kanban';

const initialState: KanbanState = {
  tasks: [],
  isLoading: true,
  error: null,
  lastSaved: null
};

function taskReducer(state: KanbanState, action: TaskAction): KanbanState {
  switch (action.type) {
    case 'SET_LOADING': {
      return {
        ...state,
        isLoading: action.payload.isLoading
      };
    }

    case 'SET_ERROR': {
      return {
        ...state,
        error: action.payload.error,
        isLoading: false
      };
    }

    case 'SET_LAST_SAVED': {
      return {
        ...state,
        lastSaved: action.payload.timestamp
      };
    }

    case 'LOAD_TASKS': {
      return {
        ...state,
        tasks: action.payload.tasks,
        isLoading: false,
        error: null
      };
    }

    case 'ADD_TASK': {
      const { title, description, columnId, priority = 'medium', tags = [] } = action.payload;
      
      // Validate input
      const sanitizedTitle = sanitizeTaskInput(title);
      const sanitizedDescription = sanitizeTaskInput(description);
      
      const validation = validateTask({
        title: sanitizedTitle,
        description: sanitizedDescription,
        columnId,
        priority
      });

      if (!validation.isValid) {
        return {
          ...state,
          error: validation.errors.join(', ')
        };
      }

      // Check column limits
      const columnTasks = state.tasks.filter(task => task.columnId === columnId);
      if (columnTasks.length >= APP_CONFIG.maxTasksPerColumn) {
        return {
          ...state,
          error: `Column limit reached (${APP_CONFIG.maxTasksPerColumn} tasks maximum)`
        };
      }

      const newTask: Task = {
        id: generateTaskId(),
        title: sanitizedTitle,
        description: sanitizedDescription,
        columnId,
        priority,
        tags: tags.slice(0, APP_CONFIG.maxTagsPerTask),
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      return {
        ...state,
        tasks: [...state.tasks, newTask],
        error: null
      };
    }

    case 'UPDATE_TASK': {
      const { taskId, updates } = action.payload;
      
      const validation = validateTask(updates);
      if (!validation.isValid) {
        return {
          ...state,
          error: validation.errors.join(', ')
        };
      }

      const updatedTasks = state.tasks.map(task =>
        task.id === taskId
          ? {
              ...task,
              ...updates,
              title: updates.title ? sanitizeTaskInput(updates.title) : task.title,
              description: updates.description ? sanitizeTaskInput(updates.description) : task.description,
              updatedAt: Date.now()
            }
          : task
      );

      return {
        ...state,
        tasks: updatedTasks,
        error: null
      };
    }

    case 'DELETE_TASK': {
      const { taskId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== taskId),
        error: null
      };
    }

    case 'BULK_DELETE': {
      const { taskIds } = action.payload;
      return {
        ...state,
        tasks: state.tasks.filter(task => !taskIds.includes(task.id)),
        error: null
      };
    }

    case 'MOVE_TASK': {
      const { taskId, targetColumnId } = action.payload;
      
      // Check if target column has space (if it has a limit)
      const targetColumnTasks = state.tasks.filter(task => 
        task.columnId === targetColumnId && task.id !== taskId
      );
      
      // This would need column config, but for now we'll allow the move
      const updatedTasks = state.tasks.map(task =>
        task.id === taskId
          ? { ...task, columnId: targetColumnId, updatedAt: Date.now() }
          : task
      );

      return {
        ...state,
        tasks: updatedTasks,
        error: null
      };
    }

    case 'CLEAR_COLUMN': {
      const { columnId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.filter(task => task.columnId !== columnId),
        error: null
      };
    }

    default:
      return state;
  }
}

export function useTaskReducer() {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Load tasks on mount
  useEffect(() => {
    let mounted = true;

    const loadTasks = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: { isLoading: true } });
        const tasks = await storageService.load();
        
        if (mounted) {
          dispatch({ type: 'LOAD_TASKS', payload: { tasks } });
        }
      } catch (error) {
        if (mounted) {
          dispatch({ 
            type: 'SET_ERROR', 
            payload: { error: 'Failed to load tasks. Please refresh the page.' } 
          });
        }
      }
    };

    loadTasks();

    return () => {
      mounted = false;
    };
  }, []);

  // Auto-save tasks when they change
  useEffect(() => {
    if (state.isLoading || state.tasks.length === 0) return;

    const saveTimeout = setTimeout(async () => {
      try {
        await storageService.save(state.tasks);
        dispatch({ type: 'SET_LAST_SAVED', payload: { timestamp: Date.now() } });
      } catch (error) {
        dispatch({ 
          type: 'SET_ERROR', 
          payload: { error: 'Failed to save tasks automatically' } 
        });
      }
    }, APP_CONFIG.autoSaveDelay);

    return () => clearTimeout(saveTimeout);
  }, [state.tasks, state.isLoading]);

  // Clear error after some time
  useEffect(() => {
    if (state.error) {
      const errorTimeout = setTimeout(() => {
        dispatch({ type: 'SET_ERROR', payload: { error: null } });
      }, 5000);

      return () => clearTimeout(errorTimeout);
    }
  }, [state.error]);

  const clearError = useCallback(() => {
    dispatch({ type: 'SET_ERROR', payload: { error: null } });
  }, []);

  const manualSave = useCallback(async () => {
    try {
      await storageService.save(state.tasks);
      dispatch({ type: 'SET_LAST_SAVED', payload: { timestamp: Date.now() } });
    } catch (error) {
      dispatch({ 
        type: 'SET_ERROR', 
        payload: { error: 'Failed to save tasks manually' } 
      });
    }
  }, [state.tasks]);

  return {
    ...state,
    dispatch,
    clearError,
    manualSave
  };
}
