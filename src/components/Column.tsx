import type { DragEvent } from 'react';
import { useState, useMemo } from 'react';
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import type { Task, ColumnId } from '../types/kanban';
import { TaskCard } from './TaskCard';
import { COLUMN_CONFIG } from '../constants/kanban';

interface ColumnProps {
  id: ColumnId;
  title: string;
  tasks: Task[];
  onDeleteTask: (taskId: string) => void;
  onMoveTask: (taskId: string, targetColumnId: ColumnId) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void;
  onAddTask?: (columnId: ColumnId) => void;
  onClearColumn?: (columnId: ColumnId) => void;
  availableColumns: { id: ColumnId; title: string }[];
  selectedTaskId?: string;
  onSelectTask?: (taskId: string) => void;
}

export function Column({ 
  id, 
  title, 
  tasks, 
  onDeleteTask, 
  onMoveTask, 
  onUpdateTask,
  onAddTask,
  onClearColumn,
  availableColumns,
  selectedTaskId,
  onSelectTask
}: ColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const columnConfig = COLUMN_CONFIG[id];
  const isOverLimit = columnConfig.limit && tasks.length >= columnConfig.limit;

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      // Sort by priority first (high -> medium -> low)
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;
      
      // Then by creation date (newest first)
      return b.createdAt - a.createdAt;
    });
  }, [tasks]);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    // Only set isDragOver to false if we're leaving the column entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onMoveTask(taskId, id);
    }
  };

  const getColumnColor = () => {
    const colors = {
      todo: 'border-blue-200 bg-blue-50',
      'in-progress': 'border-amber-200 bg-amber-50',
      done: 'border-green-200 bg-green-50'
    };
    return colors[id];
  };

  const getHeaderColor = () => {
    const colors = {
      todo: 'text-blue-700',
      'in-progress': 'text-amber-700',
      done: 'text-green-700'
    };
    return colors[id];
  };

  const getTaskCountColor = () => {
    if (isOverLimit) return 'text-red-600 font-semibold';
    if (columnConfig.limit && tasks.length >= columnConfig.limit * 0.8) return 'text-amber-600';
    return 'text-gray-600';
  };

  const handleClearColumn = () => {
    if (tasks.length > 0 && onClearColumn) {
      const confirmed = window.confirm(
        `Are you sure you want to delete all ${tasks.length} tasks in "${title}"? This action cannot be undone.`
      );
      if (confirmed) {
        onClearColumn(id);
      }
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-xl border-2 p-4 flex flex-col h-full transition-all duration-200 ${getColumnColor()} ${
        isDragOver ? 'ring-2 ring-offset-2 ring-blue-400 scale-[1.02]' : ''
      } ${isOverLimit ? 'ring-2 ring-red-300' : ''}`}
    >
      {/* Column Header */}
      <div className="mb-4 relative">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h2 className={`text-lg font-bold ${getHeaderColor()}`}>
              {title}
            </h2>
            {columnConfig.limit && (
              <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                max {columnConfig.limit}
              </span>
            )}
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded transition-colors"
              aria-label="Column actions"
            >
              <MoreHorizontal size={16} />
            </button>
            
            {showActions && (
              <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20 min-w-[140px]">
                {onAddTask && (
                  <button
                    onClick={() => {
                      onAddTask(id);
                      setShowActions(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Plus size={14} />
                    Add Task
                  </button>
                )}
                {tasks.length > 0 && onClearColumn && (
                  <button
                    onClick={() => {
                      handleClearColumn();
                      setShowActions(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Trash2 size={14} />
                    Clear All
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <p className={`text-sm ${getTaskCountColor()}`}>
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            {columnConfig.limit && ` of ${columnConfig.limit}`}
          </p>
          
          {columnConfig.description && (
            <p className="text-xs text-gray-500 italic">
              {columnConfig.description}
            </p>
          )}
        </div>

        {isOverLimit && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md">
            <p className="text-xs text-red-700">
              ⚠️ Column limit exceeded! Consider moving some tasks.
            </p>
          </div>
        )}
      </div>

      {/* Tasks Container */}
      <div className="flex-1 space-y-3 overflow-y-auto min-h-[200px] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        {sortedTasks.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-400 text-sm italic border-2 border-dashed border-gray-200 rounded-lg">
            <div className="text-center">
              <p>No tasks in this column</p>
              {onAddTask && (
                <button
                  onClick={() => onAddTask(id)}
                  className="mt-2 text-blue-600 hover:text-blue-700 text-xs underline"
                >
                  Add your first task
                </button>
              )}
            </div>
          </div>
        ) : (
          sortedTasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={onDeleteTask}
              onMove={onMoveTask}
              onUpdate={onUpdateTask}
              availableColumns={availableColumns}
              isSelected={selectedTaskId === task.id}
              onSelect={onSelectTask}
            />
          ))
        )}
      </div>

      {/* Drop Zone Indicator */}
      {isDragOver && (
        <div className="absolute inset-2 border-2 border-dashed border-blue-400 bg-blue-50/50 rounded-lg flex items-center justify-center pointer-events-none">
          <p className="text-blue-600 font-medium">Drop task here</p>
        </div>
      )}
    </div>
  );
}
