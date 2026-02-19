import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';

export interface Task {
    id: string;
    title: string;
    description: string;
    priority: 'P0' | 'P1' | 'P2' | 'P3';
    dueDate: string | null;
    columnId: string;
    order: number;
}

interface TasksState {
    byId: Record<string, Task>;
    allIds: string[];
}

const initialState: TasksState = {
    byId: {
        'task-1': {
            id: 'task-1',
            title: 'Documentation and Training',
            description: 'Create comprehensive documentation',
            priority: 'P1',
            dueDate: '2026-03-15',
            columnId: 'col-1',
            order: 1,
        },
        'task-2': {
            id: 'task-2',
            title: 'Deploy to Production',
            description: 'Deploy to production environment',
            priority: 'P0',
            dueDate: '2026-02-28',
            columnId: 'col-1',
            order: 2,
        },
        'task-3': {
            id: 'task-3',
            title: 'Assess Current Performance',
            description: 'Assess performance metrics',
            priority: 'P2',
            dueDate: '2026-03-01',
            columnId: 'col-2',
            order: 1,
        },
        'task-4': {
            id: 'task-4',
            title: 'Consult Stakeholders',
            description: 'Consult with stakeholders',
            priority: 'P1',
            dueDate: '2026-03-05',
            columnId: 'col-2',
            order: 2,
        },
        'task-5': {
            id: 'task-5',
            title: 'Requirements Gathering',
            description: 'Gather all requirements',
            priority: 'P1',
            dueDate: '2026-03-10',
            columnId: 'col-3',
            order: 1,
        },
        'task-6': {
            id: 'task-6',
            title: 'Optimize Code',
            description: 'Optimize codebase',
            priority: 'P2',
            dueDate: '2026-03-12',
            columnId: 'col-3',
            order: 2,
        },
    },
    allIds: ['task-1', 'task-2', 'task-3', 'task-4', 'task-5', 'task-6'],
};

const tasksSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        addTask: (state, action: PayloadAction<Omit<Task, 'id' | 'order'>>) => {
            const id = uuidv4();
            const columnTasks = state.allIds.filter(
                (taskId) => state.byId[taskId].columnId === action.payload.columnId
            );
            const maxOrder = columnTasks.length > 0
                ? Math.max(...columnTasks.map((taskId) => state.byId[taskId].order))
                : 0;

            state.byId[id] = {
                ...action.payload,
                id,
                order: maxOrder + 1,
            };
            state.allIds.push(id);
        },

        updateTask: (state, action: PayloadAction<Task>) => {
            state.byId[action.payload.id] = action.payload;
        },

        deleteTask: (state, action: PayloadAction<string>) => {
            delete state.byId[action.payload];
            state.allIds = state.allIds.filter((id) => id !== action.payload);
        },

        moveTask: (
            state,
            action: PayloadAction<{
                taskId: string;
                fromColumnId: string;
                toColumnId: string;
                newOrder: number;
            }>
        ) => {
            const task = state.byId[action.payload.taskId];
            if (task) {
                if (action.payload.fromColumnId !== action.payload.toColumnId) {
                    task.columnId = action.payload.toColumnId;
                }
                task.order = action.payload.newOrder;
            }
        },

        reorderTasksInColumn: (
            state,
            action: PayloadAction<{
                columnId: string;
                taskIds: string[];
            }>
        ) => {
            const { columnId, taskIds } = action.payload;
            taskIds.forEach((taskId, index) => {
                if (state.byId[taskId]) {
                    state.byId[taskId].columnId = columnId;
                    state.byId[taskId].order = index + 1;
                }
            });
        },
    },
});

export const { addTask, updateTask, deleteTask, moveTask, reorderTasksInColumn } = tasksSlice.actions;
export default tasksSlice.reducer;
