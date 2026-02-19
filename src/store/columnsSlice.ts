import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';

export interface Column {
  id: string;
  name: string;
  order: number;
  color?: string;
}

interface ColumnsState {
  byId: Record<string, Column>;
  allIds: string[];
}

const initialState: ColumnsState = {
  byId: {
    'col-1': {
      id: 'col-1',
      name: 'Backlog',
      order: 1,
      color: 'bg-slate-100',
    },
    'col-2': {
      id: 'col-2',
      name: 'To Do',
      order: 2,
      color: 'bg-yellow-100',
    },
    'col-3': {
      id: 'col-3',
      name: 'In Progress',
      order: 3,
      color: 'bg-blue-100',
    },
    'col-4': {
      id: 'col-4',
      name: 'Done',
      order: 4,
      color: 'bg-green-100',
    },
  },
  allIds: ['col-1', 'col-2', 'col-3', 'col-4'],
};

const columnsSlice = createSlice({
  name: 'columns',
  initialState,
  reducers: {
    addColumn: (state, action: PayloadAction<Omit<Column, 'id' | 'order'>>) => {
      const id = uuidv4();
      const maxOrder = state.allIds.length > 0
        ? Math.max(...state.allIds.map((colId) => state.byId[colId].order))
        : 0;

      state.byId[id] = {
        ...action.payload,
        id,
        order: maxOrder + 1,
      };
      state.allIds.push(id);
    },

    updateColumn: (state, action: PayloadAction<Column>) => {
      state.byId[action.payload.id] = action.payload;
    },

    deleteColumn: (state, action: PayloadAction<string>) => {
      delete state.byId[action.payload];
      state.allIds = state.allIds.filter((id) => id !== action.payload);
    },

    reorderColumns: (state, action: PayloadAction<string[]>) => {
      action.payload.forEach((colId, index) => {
        if (state.byId[colId]) {
          state.byId[colId].order = index + 1;
        }
      });
      state.allIds = action.payload;
    },
  },
});

export const { addColumn, updateColumn, deleteColumn, reorderColumns } =  columnsSlice.actions;
export default columnsSlice.reducer;
