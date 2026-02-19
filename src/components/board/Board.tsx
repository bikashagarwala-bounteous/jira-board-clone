import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, type DropResult } from '@hello-pangea/dnd';
import type { RootState, AppDispatch } from '../../store/store';
import { moveTask, reorderTasksInColumn } from '../../store/tasksSlice';
import { reorderColumns } from '../../store/columnsSlice';
import { ColumnComponent } from './ColumnComponent';
import { CreateColumnModal } from './CreateColumnModal';
import { Plus } from 'lucide-react';

export const Board: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [isCreateColumnOpen, setIsCreateColumnOpen] = useState(false);

  const columns = useSelector((state: RootState) => {
    return state.columns.allIds
      .map((colId) => state.columns.byId[colId])
      .sort((a, b) => a.order - b.order);
  });

  const allTasks = useSelector((state: RootState) => state.tasks.byId);

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId, type } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    if (type === 'COLUMN') {
      const newColumnOrder = [...columns];
      const [movedColumn] = newColumnOrder.splice(source.index, 1);
      newColumnOrder.splice(destination.index, 0, movedColumn);
      dispatch(reorderColumns(newColumnOrder.map((col) => col.id)));
      return;
    }

    if (source.droppableId === destination.droppableId) {
      const columnTasks = Object.values(allTasks)
        .filter((task) => task.columnId === source.droppableId)
        .sort((a, b) => a.order - b.order);

      const [movedTask] = columnTasks.splice(source.index, 1);
      columnTasks.splice(destination.index, 0, movedTask);

      dispatch(
        reorderTasksInColumn({
          columnId: source.droppableId,
          taskIds: columnTasks.map((t) => t.id),
        })
      );
    } else {
      const task = allTasks[draggableId];
      if (task) {
        const destColumnTasks = Object.values(allTasks)
          .filter((t) => t.columnId === destination.droppableId)
          .sort((a, b) => a.order - b.order);

        let newOrder = 1;
        if (destination.index < destColumnTasks.length) {
          newOrder = destColumnTasks[destination.index].order;
        } else {
          newOrder = destColumnTasks.length > 0
            ? destColumnTasks[destColumnTasks.length - 1].order + 1
            : 1;
        }

        dispatch(
          moveTask({
            taskId: draggableId,
            fromColumnId: source.droppableId,
            toColumnId: destination.droppableId,
            newOrder,
          })
        );
      }
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">

      <div className="bg-white shadow-sm border-b border-gray-200 p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Project Board</h1>
            <p className="text-gray-600 mt-1">Manage your tasks and columns</p>
          </div>
          <button
            onClick={() => setIsCreateColumnOpen(true)}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition font-medium flex items-center gap-2"
          >
            <Plus size={20} />
            Add Column
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-6 min-w-max">
            {columns.map((column) => (
              <ColumnComponent key={column.id} column={column} />
            ))}
          </div>
        </DragDropContext>
      </div>

      <CreateColumnModal
        isOpen={isCreateColumnOpen}
        onClose={() => setIsCreateColumnOpen(false)}
      />
    </div>
  );
};
