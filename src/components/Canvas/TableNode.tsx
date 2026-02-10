import { memo, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { KeyRound, Link2, Table2, Trash2 } from 'lucide-react';
import { useSchemaStore } from '../../store/useSchemaStore';
import type { Table } from '../../types';

type TableNodeData = { table: Table };

function TableNodeComponent({ data, selected }: NodeProps & { data: TableNodeData }) {
  const { table } = data;
  const selectTable = useSchemaStore(s => s.selectTable);
  const removeTable = useSchemaStore(s => s.removeTable);
  const theme = useSchemaStore(s => s.theme);
  const dk = theme === 'dark';

  const handleSelect = useCallback(() => selectTable(table.id), [selectTable, table.id]);
  const handleRemove = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      removeTable(table.id);
    },
    [removeTable, table.id]
  );

  return (
    <div
      onClick={handleSelect}
      className={[
        'rounded-lg border min-w-[220px] max-w-[320px] select-none transition-all duration-150 shadow-sm',
        selected ? 'border-accent ring-2 ring-accent/20' : dk ? 'border-border' : 'border-border-light',
        dk ? 'bg-surface' : 'bg-surface-light'
      ].join(' ')}
    >
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 py-2.5 border-b ${dk ? 'border-border' : 'border-border-light'}`}>
        <Table2 size={13} className="text-accent shrink-0" />
        <span className={`flex-1 text-xs font-semibold tracking-wide truncate ${dk ? 'text-fg' : 'text-fg-light'}`}>{table.name}</span>
        <button onClick={handleRemove} className="p-1 rounded-md text-muted hover:text-danger hover:bg-danger/10 transition-all opacity-60 hover:opacity-100" title="Delete table">
          <Trash2 size={12} />
        </button>
      </div>

      {/* Columns */}
      <div className="py-1">
        {table.columns.map(col => (
          <div key={col.id} className={`relative flex items-center gap-2 px-4 py-2 text-xs ${dk ? 'hover:bg-white/[0.04]' : 'hover:bg-black/[0.03]'}`}>
            <Handle type="target" position={Position.Left} id={`${col.id}-target`} className="!-left-[5px]" style={{ top: '50%' }} />

            {col.isPrimaryKey && <KeyRound size={12} className="text-pk shrink-0" />}
            {col.isForeignKey && !col.isPrimaryKey && <Link2 size={12} className="text-fk shrink-0" />}
            {!col.isPrimaryKey && !col.isForeignKey && <span className="w-3 shrink-0" />}

            <span className={`truncate font-medium ${dk ? 'text-fg' : 'text-fg-light'}`}>{col.name}</span>

            <span className={`ml-auto text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded ${dk ? 'text-muted bg-surface-2/60' : 'text-muted-light bg-surface-2-light/80'}`}>{col.dataType}</span>

            <Handle type="source" position={Position.Right} id={`${col.id}-source`} className="!-right-[5px]" style={{ top: '50%' }} />
          </div>
        ))}
        {table.columns.length === 0 && <p className="text-[11px] text-muted px-4 py-4 text-center">No columns</p>}
      </div>
    </div>
  );
}

export const TableNode = memo(TableNodeComponent);
