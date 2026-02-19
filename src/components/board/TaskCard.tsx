import React from 'react';
import type { Task } from '../../store/tasksSlice';
import { Draggable } from '@hello-pangea/dnd';
import { Trash2, Calendar } from 'lucide-react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store/store';
import { deleteTask } from '../../store/tasksSlice';

interface TaskCardProps {
  task: Task;
  index: number;
}

const priorityConfig = {
  P0: { color: 'bg-red-100', textColor: 'text-red-800', label: 'P0 - Critical' },
  P1: { color: 'bg-orange-100', textColor: 'text-orange-800', label: 'P1 - High' },
  P2: { color: 'bg-yellow-100', textColor: 'text-yellow-800', label: 'P2 - Medium' },
  P3: { color: 'bg-green-100', textColor: 'text-green-800', label: 'P3 - Low' },
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, index }) => {
  const dispatch = useDispatch<AppDispatch>();
  const priorityInfo = priorityConfig[task.priority];

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTask(task.id));
    }
  };

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-lg shadow-md p-4 mb-3 cursor-grab active:cursor-grabbing transition ${
            snapshot.isDragging ? 'shadow-lg scale-105' : ''
          }`}
        >
            
          <div className="flex items-start justify-between mb-2">
            <span
              className={`text-xs font-bold px-2 py-1 rounded ${priorityInfo.color} ${priorityInfo.textColor}`}
            >
              {task.priority}
            </span>
            <button
              onClick={handleDelete}
              className="p-1 hover:bg-red-100 rounded transition text-red-600"
              title="Delete task"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">
            {task.title}
          </h3>

          {task.description && (
            <p className="text-xs text-gray-600 mb-3 line-clamp-2">
              {task.description}
            </p>
          )}

          {task.dueDate && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Calendar size={14} />
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};
