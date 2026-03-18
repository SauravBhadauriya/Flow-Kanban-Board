import { useMemo, useState, useEffect, useCallback } from 'react';
import { LayoutGrid, Save, Download, Upload, Search, Filter, X } from 'lucide-react';
import { useTaskReducer } from '../hooks/useTaskReducer';
import { useToast } from '../hooks/useToast';
import type { ColumnId, TaskPriority } from '../types/kanban';
import { Column } from './Column';
import { TaskForm } from './TaskForm';
import { LoadingSpinner } from './LoadingSpinner';
import { ToastContainer } from './Toast';
import { COLUMN_CONFIG, COLUMN_ORDER, APP_CONFIG } from '../constants/kanban';
import { storageService } from '../services/storageService';

export function KanbanBoard() {
  const { tasks, isLoading, error, lastSaved, dispatch, clearError, manualSave } = useTaskReducer();
  const { toasts, removeToast, success, error: showError, info } = useToast();
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [defaultColumn, setDefaultColumn] = useState<ColumnId>('todo');

  const columns = COLUMN_ORDER.map(id => ({
    id,
    title: COLUMN_CONFIG[id].title,
    description: COLUMN_CONFIG[id].description
  }));

  // Filter and search tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchQuery, priorityFilter]);

  const columnTasks = useMemo(() => {
    return columns.map(column => ({
      ...column,
      tasks: filteredTasks.filter(task => task.columnId === column.id),
    }));
  }, [columns, filteredTasks]);

  // Show error toasts
  useEffect(() => {
    if (error) {
      showError(error);
      clearError();
    }
  }, [error, showError, clearError]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const activeElement = document.activeElement;
        if (activeElement?.tagName !== 'INPUT' && activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          document.getElementById('search-input')?.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAddTask = useCallback((title: string, description: string, columnId: ColumnId, priority?: TaskPriority, tags?: string[]) => {
    dispatch({ 
      type: 'ADD_TASK', 
      payload: { title, description, columnId, priority, tags } 
    });
    success('Task created successfully!');
  }, [dispatch, success]);

  const handleDeleteTask = useCallback((taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
      dispatch({ type: 'DELETE_TASK', payload: { taskId } });
      success('Task deleted successfully!');
      
      if (selectedTaskId === taskId) {
        setSelectedTaskId(null);
      }
    }
  }, [dispatch, success, tasks, selectedTaskId]);

  const handleMoveTask = useCallback((taskId: string, targetColumnId: ColumnId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && task.columnId !== targetColumnId) {
      dispatch({ type: 'MOVE_TASK', payload: { taskId, targetColumnId } });
      info(`Task moved to ${COLUMN_CONFIG[targetColumnId].title}`);
    }
  }, [dispatch, info, tasks]);

  const handleUpdateTask = useCallback((taskId: string, updates: Partial<any>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { taskId, updates } });
    success('Task updated successfully!');
  }, [dispatch, success]);

  const handleClearColumn = useCallback((columnId: ColumnId) => {
    dispatch({ type: 'CLEAR_COLUMN', payload: { columnId } });
    success(`All tasks cleared from ${COLUMN_CONFIG[columnId].title}`);
  }, [dispatch, success]);

  const handleExportData = useCallback(async () => {
    try {
      const data = {
        version: APP_CONFIG.version,
        exportDate: new Date().toISOString(),
        tasks: tasks
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kanban-board-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      success('Data exported successfully!');
    } catch (error) {
      showError('Failed to export data');
    }
  }, [tasks, success, showError]);

  const handleImportData = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.tasks && Array.isArray(data.tasks)) {
          dispatch({ type: 'LOAD_TASKS', payload: { tasks: data.tasks } });
          success(`Imported ${data.tasks.length} tasks successfully!`);
        } else {
          showError('Invalid file format');
        }
      } catch (error) {
        showError('Failed to import data');
      }
    };
    reader.readAsText(file);
    
    // Reset input
    event.target.value = '';
  }, [dispatch, success, showError]);

  const handleOpenTaskForm = useCallback((columnId?: ColumnId) => {
    if (columnId) {
      setDefaultColumn(columnId);
    }
    setShowTaskForm(true);
  }, []);

  const getTaskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.columnId === 'done').length;
    const inProgress = tasks.filter(t => t.columnId === 'in-progress').length;
    const todo = tasks.filter(t => t.columnId === 'todo').length;
    
    return { total, completed, inProgress, todo };
  }, [tasks]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" className="text-blue-600 mb-4" />
          <p className="text-gray-600">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <LayoutGrid className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">{APP_CONFIG.name}</h1>
                <p className="text-gray-600 text-lg">
                  {APP_CONFIG.description}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={manualSave}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Manual save"
              >
                <Save size={16} />
                Save
              </button>
              
              <button
                onClick={handleExportData}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Export data"
              >
                <Download size={16} />
                Export
              </button>
              
              <label className="flex items-center gap-2 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <Upload size={16} />
                Import
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-2xl font-bold text-gray-900">{getTaskStats.total}</div>
              <div className="text-sm text-gray-600">Total Tasks</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-2xl font-bold text-blue-600">{getTaskStats.todo}</div>
              <div className="text-sm text-gray-600">To Do</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-2xl font-bold text-amber-600">{getTaskStats.inProgress}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="text-2xl font-bold text-green-600">{getTaskStats.completed}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  id="search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks... (Press / to focus)"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-gray-400" />
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">🔴 High Priority</option>
                  <option value="medium">🔵 Medium Priority</option>
                  <option value="low">⚪ Low Priority</option>
                </select>
              </div>
            </div>

            <TaskForm
              onAddTask={handleAddTask}
              defaultColumn={defaultColumn}
              isLoading={isLoading}
            />
          </div>

          {/* Active filters indicator */}
          {(searchQuery || priorityFilter !== 'all') && (
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
              <span>Active filters:</span>
              {searchQuery && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md">
                  Search: "{searchQuery}"
                </span>
              )}
              {priorityFilter !== 'all' && (
                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-md">
                  Priority: {priorityFilter}
                </span>
              )}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setPriorityFilter('all');
                }}
                className="text-blue-600 hover:text-blue-700 underline"
              >
                Clear all
              </button>
            </div>
          )}
        </header>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
          {columnTasks.map(column => (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              tasks={column.tasks}
              onDeleteTask={handleDeleteTask}
              onMoveTask={handleMoveTask}
              onUpdateTask={handleUpdateTask}
              onAddTask={handleOpenTaskForm}
              onClearColumn={handleClearColumn}
              availableColumns={columns}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
            />
          ))}
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-gray-500 space-y-2">
          <p>
            Tasks are automatically saved to your browser
            {lastSaved && (
              <span className="ml-2">
                • Last saved: {new Date(lastSaved).toLocaleTimeString()}
              </span>
            )}
          </p>
          <p className="text-xs">
            {APP_CONFIG.name} v{APP_CONFIG.version} • 
            Press <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">N</kbd> to add task • 
            Press <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">/</kbd> to search
          </p>
        </footer>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
}
