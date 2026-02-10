import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { useSchemaStore } from '../../store/useSchemaStore';
import { TableEditor } from './TableEditor';
import { Plus, Trash2, Table2, Columns3, MousePointerClick } from 'lucide-react';

interface SidebarProps {
  onClose: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Sidebar({ onClose }: SidebarProps) {
  const tables = useSchemaStore(s => s.tables);
  const selectedTableId = useSchemaStore(s => s.selectedTableId);
  const addTable = useSchemaStore(s => s.addTable);
  const selectTable = useSchemaStore(s => s.selectTable);
  const clearAll = useSchemaStore(s => s.clearAll);
  const theme = useSchemaStore(s => s.theme);

  const dk = theme === 'dark';
  const selectedTable = tables.find(t => t.id === selectedTableId) ?? null;
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: 'power2.out' });
    }
  }, []);

  return (
    <aside ref={ref} className={`w-[300px] h-full flex flex-col border-r shrink-0 ${dk ? 'bg-surface border-border' : 'bg-surface-light border-border-light'}`}>
      {/* Tables section */}
      <div className={`px-4 pt-4 pb-3 border-b ${dk ? 'border-border' : 'border-border-light'}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Columns3 size={14} className={dk ? 'text-muted' : 'text-muted-light'} />
            <span className={`text-[11px] font-semibold uppercase tracking-widest ${dk ? 'text-muted' : 'text-muted-light'}`}>Tables</span>
            {tables.length > 0 && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${dk ? 'bg-surface-2 text-muted' : 'bg-surface-2-light text-muted-light'}`}>{tables.length}</span>
            )}
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => addTable()}
              className={`p-1.5 rounded-md transition-colors ${dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'}`}
              title="Add table"
            >
              <Plus size={14} strokeWidth={2.5} />
            </button>
            {tables.length > 0 && (
              <button onClick={clearAll} className="p-1.5 rounded-md transition-colors text-muted hover:text-danger hover:bg-danger/10" title="Clear all">
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-0.5 max-h-[220px] overflow-y-auto">
          {tables.map(table => (
            <button
              key={table.id}
              onClick={() => selectTable(table.id)}
              className={[
                'flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-xs transition-colors',
                table.id === selectedTableId ? 'bg-accent/10 text-accent' : dk ? 'text-fg hover:bg-surface-2' : 'text-fg-light hover:bg-surface-2-light'
              ].join(' ')}
            >
              <Table2 size={14} className={table.id === selectedTableId ? 'text-accent' : dk ? 'text-muted' : 'text-muted-light'} />
              <span className="truncate flex-1 font-medium">{table.name}</span>
              <span className={`text-[10px] tabular-nums ${dk ? 'text-muted' : 'text-muted-light'}`}>
                {table.columns.length} col{table.columns.length !== 1 ? 's' : ''}
              </span>
            </button>
          ))}
          {tables.length === 0 && (
            <div className={`flex flex-col items-center gap-2 py-8 ${dk ? 'text-muted' : 'text-muted-light'}`}>
              <MousePointerClick size={20} />
              <p className="text-xs">No tables yet</p>
              <p className="text-[10px]">Click "Add Table" to start</p>
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto">
        {selectedTable ? (
          <TableEditor table={selectedTable} />
        ) : (
          <div className={`flex flex-col items-center justify-center h-full gap-2 ${dk ? 'text-muted' : 'text-muted-light'}`}>
            <Table2 size={22} />
            <p className="text-xs">Select a table to edit</p>
          </div>
        )}
      </div>
    </aside>
  );
}
