import type { Task, StorageService } from '../types/kanban';

const STORAGE_KEY = 'flow-kanban-tasks';
const BACKUP_KEY = 'flow-kanban-tasks-backup';
const VERSION_KEY = 'flow-kanban-version';
const CURRENT_VERSION = '1.0.0';

class LocalStorageService implements StorageService {
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private validateTasks(tasks: unknown): tasks is Task[] {
    if (!Array.isArray(tasks)) return false;
    
    return tasks.every(task => 
      typeof task === 'object' &&
      task !== null &&
      typeof task.id === 'string' &&
      typeof task.title === 'string' &&
      typeof task.description === 'string' &&
      typeof task.columnId === 'string' &&
      ['todo', 'in-progress', 'done'].includes(task.columnId) &&
      typeof task.createdAt === 'number' &&
      typeof task.updatedAt === 'number'
    );
  }

  private migrateTasksIfNeeded(tasks: any[]): Task[] {
    return tasks.map(task => ({
      ...task,
      priority: task.priority || 'medium',
      updatedAt: task.updatedAt || task.createdAt || Date.now(),
      tags: task.tags || []
    }));
  }

  async save(tasks: Task[]): Promise<void> {
    try {
      // Create backup before saving
      const currentData = localStorage.getItem(STORAGE_KEY);
      if (currentData) {
        localStorage.setItem(BACKUP_KEY, currentData);
      }

      // Save new data
      const dataToSave = {
        version: CURRENT_VERSION,
        timestamp: Date.now(),
        tasks
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
      
      // Simulate async operation for consistency
      await this.delay(1);
    } catch (error) {
      console.error('Failed to save tasks to localStorage:', error);
      throw new Error('Failed to save tasks. Please try again.');
    }
  }

  async load(): Promise<Task[]> {
    try {
      await this.delay(1); // Simulate async loading
      
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const data = JSON.parse(stored);
      
      // Handle different data formats
      let tasks: any[];
      if (data.tasks && Array.isArray(data.tasks)) {
        tasks = data.tasks;
      } else if (Array.isArray(data)) {
        tasks = data;
      } else {
        return [];
      }

      // Migrate old format if needed
      const migratedTasks = this.migrateTasksIfNeeded(tasks);
      
      if (!this.validateTasks(migratedTasks)) {
        console.warn('Invalid task data found, attempting recovery from backup');
        return this.loadFromBackup();
      }

      return migratedTasks;
    } catch (error) {
      console.error('Failed to load tasks from localStorage:', error);
      return this.loadFromBackup();
    }
  }

  private async loadFromBackup(): Promise<Task[]> {
    try {
      const backup = localStorage.getItem(BACKUP_KEY);
      if (!backup) return [];

      const data = JSON.parse(backup);
      const tasks = Array.isArray(data) ? data : data.tasks || [];
      const migratedTasks = this.migrateTasksIfNeeded(tasks);
      
      if (this.validateTasks(migratedTasks)) {
        console.info('Successfully recovered tasks from backup');
        return migratedTasks;
      }
    } catch (error) {
      console.error('Failed to load backup:', error);
    }
    
    return [];
  }

  async clear(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(BACKUP_KEY);
      localStorage.removeItem(VERSION_KEY);
      await this.delay(1);
    } catch (error) {
      console.error('Failed to clear storage:', error);
      throw new Error('Failed to clear storage');
    }
  }

  getStorageInfo(): { size: number; lastModified: number | null } {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const size = data ? new Blob([data]).size : 0;
      
      const stored = data ? JSON.parse(data) : null;
      const lastModified = stored?.timestamp || null;
      
      return { size, lastModified };
    } catch {
      return { size: 0, lastModified: null };
    }
  }
}

export const storageService = new LocalStorageService();