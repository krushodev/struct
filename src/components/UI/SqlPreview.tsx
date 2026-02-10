import { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import { Copy, Check, X, Code2, Database } from 'lucide-react';
import { useSchemaStore } from '../../store/useSchemaStore';
import { generateSql, getDialectLabel } from '../../utils/sqlGenerators';

export function SqlPreview() {
  const tables = useSchemaStore(s => s.tables);
  const relations = useSchemaStore(s => s.relations);
  const dialect = useSchemaStore(s => s.dialect);
  const theme = useSchemaStore(s => s.theme);
  const toggleSqlPreview = useSchemaStore(s => s.toggleSqlPreview);

  const dk = theme === 'dark';
  const ref = useRef<HTMLElement>(null);

  const sql = useMemo(() => generateSql(dialect, tables, relations), [dialect, tables, relations]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ref.current) {
      gsap.fromTo(ref.current, { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
    }
  }, []);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [sql]);

  return (
    <aside ref={ref} className={`w-[400px] h-full flex flex-col border-l shrink-0 ${dk ? 'bg-surface border-border' : 'bg-surface-light border-border-light'}`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-4 h-12 border-b shrink-0 ${dk ? 'border-border' : 'border-border-light'}`}>
        <div className="flex items-center gap-2.5">
          <Code2 size={14} className="text-accent" />
          <span className={`text-xs font-semibold ${dk ? 'text-fg' : 'text-fg-light'}`}>SQL Preview</span>
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-accent/10 text-accent font-medium">{getDialectLabel(dialect)}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className={`p-1.5 rounded-md transition-colors ${
              copied ? 'text-success bg-success/10' : dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'
            }`}
            title={copied ? 'Copied!' : 'Copy SQL'}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          <button
            onClick={toggleSqlPreview}
            className={`p-1.5 rounded-md transition-colors ${dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'}`}
            title="Close"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* SQL Content */}
      <div className="flex-1 overflow-auto p-5">
        <pre className={`text-xs leading-[1.8] font-mono whitespace-pre-wrap break-words ${dk ? 'text-fg/85' : 'text-fg-light/85'}`}>{sql}</pre>
      </div>

      {/* Footer */}
      <div className={`flex items-center gap-2 px-4 py-2.5 border-t text-[10px] ${dk ? 'border-border text-muted' : 'border-border-light text-muted-light'}`}>
        <Database size={11} />
        <span>
          {tables.length} table{tables.length !== 1 ? 's' : ''} &middot; {relations.length} relation{relations.length !== 1 ? 's' : ''} &middot; Live
        </span>
      </div>
    </aside>
  );
}
