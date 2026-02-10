import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Table, Column, Relation, SqlDialect, SchemaState } from '../types';

const generateId = () => crypto.randomUUID();

const STORAGE_KEY = 'struct-state';

function loadFromStorage(): Partial<SchemaState> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

function saveToStorage(state: Pick<SchemaState, 'tables' | 'relations' | 'dialect' | 'theme'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

interface SchemaActions {
  addTable: (position?: { x: number; y: number }) => void;
  removeTable: (tableId: string) => void;
  updateTableName: (tableId: string, name: string) => void;
  selectTable: (tableId: string | null) => void;
  updateTablePosition: (tableId: string, position: { x: number; y: number }) => void;

  addColumn: (tableId: string) => void;
  removeColumn: (tableId: string, columnId: string) => void;
  updateColumn: (tableId: string, columnId: string, updates: Partial<Column>) => void;

  addRelation: (relation: Omit<Relation, 'id'>) => void;
  removeRelation: (relationId: string) => void;
  updateRelation: (relationId: string, updates: Partial<Relation>) => void;

  setDialect: (dialect: SqlDialect) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleSqlPreview: () => void;

  loadState: (state: Partial<SchemaState>) => void;
  clearAll: () => void;
}

const saved = loadFromStorage();

const initialState: SchemaState = {
  tables: saved?.tables ?? [],
  relations: saved?.relations ?? [],
  selectedTableId: null,
  dialect: (saved?.dialect as SqlDialect) ?? 'postgresql',
  theme: (saved?.theme as 'dark' | 'light') ?? 'dark',
  showSqlPreview: false
};

export const useSchemaStore = create<SchemaState & SchemaActions>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    addTable: position => {
      const tableCount = get().tables.length;
      const newTable: Table = {
        id: generateId(),
        name: `table_${tableCount + 1}`,
        columns: [
          {
            id: generateId(),
            name: 'id',
            dataType: get().dialect === 'postgresql' ? 'SERIAL' : get().dialect === 'mysql' ? 'INT AUTO_INCREMENT' : get().dialect === 'sqlserver' ? 'INT IDENTITY(1,1)' : 'INTEGER',
            isPrimaryKey: true,
            isForeignKey: false,
            isNotNull: true,
            isUnique: false,
            defaultValue: ''
          }
        ],
        position: position ?? { x: 100 + tableCount * 50, y: 100 + tableCount * 50 }
      };
      set(s => ({ tables: [...s.tables, newTable], selectedTableId: newTable.id }));
    },

    removeTable: tableId => {
      set(s => ({
        tables: s.tables.filter(t => t.id !== tableId),
        relations: s.relations.filter(r => r.sourceTableId !== tableId && r.targetTableId !== tableId),
        selectedTableId: s.selectedTableId === tableId ? null : s.selectedTableId
      }));
    },

    updateTableName: (tableId, name) => {
      set(s => ({
        tables: s.tables.map(t => (t.id === tableId ? { ...t, name } : t))
      }));
    },

    selectTable: tableId => set({ selectedTableId: tableId }),

    updateTablePosition: (tableId, position) => {
      set(s => ({
        tables: s.tables.map(t => (t.id === tableId ? { ...t, position } : t))
      }));
    },

    addColumn: tableId => {
      const newColumn: Column = {
        id: generateId(),
        name: 'column',
        dataType: 'VARCHAR(255)',
        isPrimaryKey: false,
        isForeignKey: false,
        isNotNull: false,
        isUnique: false,
        defaultValue: ''
      };
      set(s => ({
        tables: s.tables.map(t => (t.id === tableId ? { ...t, columns: [...t.columns, newColumn] } : t))
      }));
    },

    removeColumn: (tableId, columnId) => {
      set(s => ({
        tables: s.tables.map(t => (t.id === tableId ? { ...t, columns: t.columns.filter(c => c.id !== columnId) } : t)),
        relations: s.relations.filter(r => !((r.sourceTableId === tableId && r.sourceColumnId === columnId) || (r.targetTableId === tableId && r.targetColumnId === columnId)))
      }));
    },

    updateColumn: (tableId, columnId, updates) => {
      set(s => ({
        tables: s.tables.map(t =>
          t.id === tableId
            ? {
                ...t,
                columns: t.columns.map(c => (c.id === columnId ? { ...c, ...updates } : c))
              }
            : t
        )
      }));
    },

    addRelation: relation => {
      const newRelation: Relation = { ...relation, id: generateId() };
      set(s => ({ relations: [...s.relations, newRelation] }));
    },

    removeRelation: relationId => {
      set(s => ({
        relations: s.relations.filter(r => r.id !== relationId)
      }));
    },

    updateRelation: (relationId, updates) => {
      set(s => ({
        relations: s.relations.map(r => (r.id === relationId ? { ...r, ...updates } : r))
      }));
    },

    setDialect: dialect => set({ dialect }),
    setTheme: theme => {
      document.body.className = theme;
      set({ theme });
    },
    toggleSqlPreview: () => set(s => ({ showSqlPreview: !s.showSqlPreview })),

    loadState: state => set(state),
    clearAll: () => {
      localStorage.removeItem(STORAGE_KEY);
      set({
        tables: [],
        relations: [],
        selectedTableId: null
      });
    }
  }))
);

// Auto-save subscription
useSchemaStore.subscribe(
  s => ({ tables: s.tables, relations: s.relations, dialect: s.dialect, theme: s.theme }),
  slice => saveToStorage(slice),
  { equalityFn: (a, b) => JSON.stringify(a) === JSON.stringify(b) }
);

// Apply theme on load
document.body.className = initialState.theme;
