import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Droppable } from '@hello-pangea/dnd';
import type { RootState, AppDispatch } from '../../store/store';
import { TaskCard } from './TaskCard';
import { CreateTaskModal } from './CreateTaskModal';
import { Plus, Trash2 } from 'lucide-react';
import { deleteColumn } from '../../store/columnsSlice';
import type { Column } from '../../store/columnsSlice';

interface ColumnProps {
  column: Column;
}

export const ColumnComponent: React.FC<ColumnProps> = ({ column }) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const tasks = useSelector((state: RootState) => {
    const columnTasks = state.tasks.allIds
      .filter((taskId) => state.tasks.byId[taskId].columnId === column.id)
      .map((taskId) => state.tasks.byId[taskId])
      .sort((a, b) => a.order - b.order);
    return columnTasks;
  });

  const handleDeleteColumn = () => {
    if (tasks.length > 0) {
      alert('Cannot delete column with tasks. Please move or delete all tasks first.');
      return;
    }
    if (window.confirm(`Delete column "${column.name}"?`)) {
      dispatch(deleteColumn(column.id));
    }
  };

  return (
    <>
      <div className={`shrink-0 w-80 rounded-lg ${column.color || 'bg-gray-100'} p-4`}>

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-800">{column.name}</h2>
            <span className="bg-gray-400 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
              {tasks.length}
            </span>
          </div>
          <button
            onClick={handleDeleteColumn}
            className="p-1 hover:bg-red-200 rounded transition text-red-600"
            title="Delete column"
          >
            <Trash2 size={18} />
          </button>
        </div>

        <Droppable droppableId={column.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`min-h-96 rounded-lg transition ${snapshot.isDraggingOver ? 'bg-white/50 shadow-inset' : ''} p-2`}
            >

              {tasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))}

              {provided.placeholder}

              {tasks.length === 0 && (
                <div className="flex items-center justify-center h-32 text-gray-400">
                  <p className="text-sm text-center">
                    Drag tasks here or create a new one
                  </p>
                </div>
              )}
            </div>
          )}
        </Droppable>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition font-medium flex items-center justify-center gap-2"
        >
          <Plus size={18} />
          Add Task
        </button>
      </div>

      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        columnId={column.id}
      />
    </>
  );
};
