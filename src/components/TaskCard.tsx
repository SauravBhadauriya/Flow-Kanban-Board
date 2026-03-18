import { DragEvent, useState, useRef } from 'react';
import { Trash2, MoveRight, Edit3, Calendar, Tag, MoreVertical } from 'lucide-react';
import type { Task, ColumnId, TaskPriority } from '../types/kanban';
import { PRIORITY_CONFIG } from '../constants/kanban';

interface TaskCardProps {
  task: Task;
  onDelete: (taskId: string) => void;
  onMove: (taskId: string, targetColumnId: ColumnId) => void;
  onUpdate?: (taskId: string, updates: Partial<Task>) => void;
  availableColumns: { id: ColumnId; title: string }[];
  isSelected?: boolean;
  onSelect?: (taskId: string) => void;
}

export function TaskCard({ 
  task, 
  onDelete, 
  onMove, 
  onUpdate,
  availableColumns, 
  isSelected = false,
  onSelect 
}: TaskCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);
  
  const cardRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  
  const otherColumns = availableColumns.filter(col => col.id !== task.columnId);

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('taskId', task.id);
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setShowActions(false);
  };

  const handleSaveEdit = () => {
    if (onUpdate && (editTitle.trim() !== task.title || editDescription.trim() !== task.description)) {
      onUpdate(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim()
      });
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (e.target === cardRef.current || cardRef.current?.contains(e.target as Node)) {
      if (!isEditing && onSelect) {
        onSelect(task.id);
      }
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-sm border-2 border-blue-300 space-y-3">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full font-semibold text-gray-900 bg-transparent border-none outline-none resize-none"
          placeholder="Task title"
          autoFocus
        />
        
        <textarea
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full text-sm text-gray-600 bg-transparent border-none outline-none resize-none"
          placeholder="Task description"
          rows={2}
        />
        
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSaveEdit}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded transition-colors"
          >
            Save
          </button>
          <button
            onClick={handleCancelEdit}
            className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded transition-colors"
          >
            Cancel
          </button>
        </div>
        <p className="text-xs text-gray-500">
          Press Ctrl+Enter to save, Escape to cancel
        </p>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleCardClick}
      className={`bg-white rounded-lg p-4 shadow-sm border transition-all duration-200 cursor-grab active:cursor-grabbing hover:shadow-md group relative ${
        isDragging ? 'opacity-50 rotate-2' : ''
      } ${
        isSelected ? 'border-blue-300 ring-2 ring-blue-100' : 'border-gray-200 hover:border-gray-300'
      }`}
    >
      {/* Priority indicator */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowActions(!showActions);
          }}
          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
          aria-label="Task actions"
        >
          <MoreVertical size={14} />
        </button>
        
        {showActions && (
          <div
            ref={actionsRef}
            className="absolute right-0 top-6 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <Edit3 size={14} />
              Edit
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Priority badge */}
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(task.priority)}`}>
          {PRIORITY_CONFIG[task.priority].icon}
          {PRIORITY_CONFIG[task.priority].label}
        </span>
        
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar size={12} />
          {formatDate(task.createdAt)}
        </div>
      </div>

      {/* Task content */}
      <div className="mb-3">
        <h3 className="font-semibold text-gray-900 leading-tight mb-2 pr-6">
          {task.title}
        </h3>
        
        {task.description && (
          <p className="text-sm text-gray-600 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded-md"
            >
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Move buttons */}
      {otherColumns.length > 0 && (
        <div className="flex gap-2 flex-wrap opacity-0 group-hover:opacity-100 transition-opacity">
          {otherColumns.map(col => (
            <button
              key={col.id}
              onClick={(e) => {
                e.stopPropagation();
                onMove(task.id, col.id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 rounded-md transition-colors duration-150 border border-transparent hover:border-blue-200"
            >
              <MoveRight size={12} />
              {col.title}
            </button>
          ))}
        </div>
      )}

      {/* Updated indicator */}
      {task.updatedAt !== task.createdAt && (
        <div className="absolute bottom-2 left-2 w-2 h-2 bg-blue-400 rounded-full opacity-60" 
             title={`Updated ${formatDate(task.updatedAt)}`} />
      )}
    </div>
  );
}
