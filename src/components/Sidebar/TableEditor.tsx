import { useCallback } from 'react';
import { Plus, Trash2, KeyRound, Link2, ShieldCheck, Fingerprint, Type, Hash } from 'lucide-react';
import { useSchemaStore } from '../../store/useSchemaStore';
import { DATA_TYPES } from '../../types';
import type { Table, Column } from '../../types';

interface TableEditorProps {
  table: Table;
}

export function TableEditor({ table }: TableEditorProps) {
  const updateTableName = useSchemaStore(s => s.updateTableName);
  const addColumn = useSchemaStore(s => s.addColumn);
  const removeColumn = useSchemaStore(s => s.removeColumn);
  const updateColumn = useSchemaStore(s => s.updateColumn);
  const dialect = useSchemaStore(s => s.dialect);
  const theme = useSchemaStore(s => s.theme);

  const dk = theme === 'dark';
  const dataTypes = DATA_TYPES[dialect];

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => updateTableName(table.id, e.target.value), [updateTableName, table.id]);

  const handleColumnUpdate = useCallback((columnId: string, updates: Partial<Column>) => updateColumn(table.id, columnId, updates), [updateColumn, table.id]);

  const input = `w-full px-3 py-2 rounded-lg text-xs border outline-none transition-colors ${
    dk ? 'bg-bg border-border text-fg placeholder:text-muted focus:border-accent/50' : 'bg-surface-2-light border-border-light text-fg-light placeholder:text-muted-light focus:border-accent/50'
  }`;

  return (
    <div className="px-4 py-4">
      {/* Table Name */}
      <div className="mb-5">
        <label className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest mb-2 ${dk ? 'text-muted' : 'text-muted-light'}`}>
          <Type size={11} />
          Table Name
        </label>
        <input type="text" value={table.name} onChange={handleNameChange} className={input + ' font-medium'} placeholder="Enter table name..." />
      </div>

      {/* Columns */}
      <div className="flex items-center justify-between mb-3">
        <label className={`flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest ${dk ? 'text-muted' : 'text-muted-light'}`}>
          <Hash size={11} />
          Columns
          <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${dk ? 'bg-surface-2 text-muted' : 'bg-surface-2-light text-muted-light'}`}>{table.columns.length}</span>
        </label>
        <button
          onClick={() => addColumn(table.id)}
          className={`p-1.5 rounded-md transition-colors ${dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'}`}
          title="Add column"
        >
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {table.columns.map(col => (
          <ColumnRow
            key={col.id}
            column={col}
            dataTypes={dataTypes}
            dk={dk}
            inputClass={input}
            onUpdate={updates => handleColumnUpdate(col.id, updates)}
            onRemove={() => removeColumn(table.id, col.id)}
          />
        ))}
        {table.columns.length === 0 && <p className={`text-xs py-6 text-center ${dk ? 'text-muted' : 'text-muted-light'}`}>No columns yet</p>}
      </div>
    </div>
  );
}

interface ColumnRowProps {
  column: Column;
  dataTypes: string[];
  dk: boolean;
  inputClass: string;
  onUpdate: (updates: Partial<Column>) => void;
  onRemove: () => void;
}

function ColumnRow({ column, dataTypes, dk, inputClass, onUpdate, onRemove }: ColumnRowProps) {
  const tog = (active: boolean) =>
    `flex items-center gap-1 px-2 py-1.5 rounded-md text-[10px] font-semibold transition-colors ${
      active ? 'bg-accent/15 text-accent' : dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'
    }`;

  return (
    <div className={`rounded-lg border p-3 ${dk ? 'border-border bg-surface-2/30' : 'border-border-light bg-surface-2-light/50'}`}>
      {/* Name row */}
      <div className="flex items-center gap-2 mb-2.5">
        <input type="text" value={column.name} onChange={e => onUpdate({ name: e.target.value })} placeholder="Column name" className={inputClass + ' flex-1'} />
        <button onClick={onRemove} className="p-1.5 rounded-md text-muted hover:text-danger hover:bg-danger/10 transition-colors" title="Remove column">
          <Trash2 size={12} />
        </button>
      </div>

      {/* Data type */}
      <div className="mb-2.5">
        <select value={column.dataType} onChange={e => onUpdate({ dataType: e.target.value })} className={inputClass + ' cursor-pointer'}>
          {dataTypes.map(dt => (
            <option key={dt} value={dt}>
              {dt}
            </option>
          ))}
        </select>
      </div>

      {/* Constraints */}
      <div className="flex flex-wrap items-center gap-1">
        <button onClick={() => onUpdate({ isPrimaryKey: !column.isPrimaryKey, isNotNull: !column.isPrimaryKey ? true : column.isNotNull })} className={tog(column.isPrimaryKey)} title="Primary Key">
          <KeyRound size={11} />
          <span>PK</span>
        </button>
        <button onClick={() => onUpdate({ isForeignKey: !column.isForeignKey })} className={tog(column.isForeignKey)} title="Foreign Key">
          <Link2 size={11} />
          <span>FK</span>
        </button>
        <button onClick={() => onUpdate({ isNotNull: !column.isNotNull })} className={tog(column.isNotNull)} title="NOT NULL">
          <ShieldCheck size={11} />
          <span>NN</span>
        </button>
        <button onClick={() => onUpdate({ isUnique: !column.isUnique })} className={tog(column.isUnique)} title="UNIQUE">
          <Fingerprint size={11} />
          <span>UQ</span>
        </button>
        <input
          type="text"
          value={column.defaultValue}
          onChange={e => onUpdate({ defaultValue: e.target.value })}
          placeholder="Default value"
          className={`${inputClass} ml-auto max-w-[100px] text-[11px]`}
        />
      </div>
    </div>
  );
}
