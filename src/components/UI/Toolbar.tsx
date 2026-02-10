import { useCallback, useState } from 'react';
import { Plus, Download, Sun, Moon, Code2, ChevronDown, PanelLeftClose, PanelLeftOpen, Database, FileCode, Image, FileImage } from 'lucide-react';
import { useSchemaStore } from '../../store/useSchemaStore';
import { getDialectLabel } from '../../utils/sqlGenerators';
import { downloadSqlFile, exportAsPng, exportAsSvg } from '../../utils/exportUtils';
import type { SqlDialect } from '../../types';

const dialects: SqlDialect[] = ['postgresql', 'mysql', 'sqlite', 'sqlserver'];

interface ToolbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Toolbar({ sidebarOpen, onToggleSidebar }: ToolbarProps) {
  const tables = useSchemaStore(s => s.tables);
  const relations = useSchemaStore(s => s.relations);
  const dialect = useSchemaStore(s => s.dialect);
  const theme = useSchemaStore(s => s.theme);
  const addTable = useSchemaStore(s => s.addTable);
  const setDialect = useSchemaStore(s => s.setDialect);
  const setTheme = useSchemaStore(s => s.setTheme);
  const toggleSqlPreview = useSchemaStore(s => s.toggleSqlPreview);
  const showSqlPreview = useSchemaStore(s => s.showSqlPreview);

  const dk = theme === 'dark';
  const [exportOpen, setExportOpen] = useState(false);

  const handleExportSql = useCallback(() => {
    downloadSqlFile(dialect, tables, relations);
    setExportOpen(false);
  }, [dialect, tables, relations]);
  const handleExportPng = useCallback(async () => {
    const el = document.querySelector('.react-flow') as HTMLElement | null;
    if (el) await exportAsPng(el);
    setExportOpen(false);
  }, []);
  const handleExportSvg = useCallback(async () => {
    const el = document.querySelector('.react-flow') as HTMLElement | null;
    if (el) await exportAsSvg(el);
    setExportOpen(false);
  }, []);

  const btn = `inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
    dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'
  }`;

  const btnActive = `inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-accent/10 text-accent cursor-pointer`;

  return (
    <header className={`flex items-center justify-between px-4 h-12 border-b shrink-0 ${dk ? 'bg-surface border-border' : 'bg-surface-light border-border-light'}`}>
      {/* Left */}
      <div className="flex items-center gap-2">
        <button onClick={onToggleSidebar} className={btn} title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}>
          {sidebarOpen ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
        </button>

        <div className={`h-5 w-px ${dk ? 'bg-border' : 'bg-border-light'}`} />

        <div className="flex items-center gap-1.5">
          <Database size={15} className="text-accent" />
          <span className={`text-xs font-bold tracking-wide ${dk ? 'text-fg' : 'text-fg-light'}`}>Struct</span>
        </div>

        <div className={`h-5 w-px hidden sm:block ${dk ? 'bg-border' : 'bg-border-light'}`} />

        <button onClick={() => addTable()} className={`${btn} hidden sm:inline-flex`}>
          <Plus size={14} strokeWidth={2.5} />
          <span>Add Table</span>
        </button>
        <button onClick={() => addTable()} className={`${btn} sm:hidden`} title="Add table">
          <Plus size={14} strokeWidth={2.5} />
        </button>
      </div>

      {/* Center */}
      <div className="hidden sm:flex items-center">
        <select
          value={dialect}
          onChange={e => setDialect(e.target.value as SqlDialect)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border outline-none cursor-pointer ${
            dk ? 'bg-surface-2 border-border text-fg' : 'bg-surface-2-light border-border-light text-fg-light'
          }`}
        >
          {dialects.map(d => (
            <option key={d} value={d}>
              {getDialectLabel(d)}
            </option>
          ))}
        </select>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1">
        <button onClick={toggleSqlPreview} className={showSqlPreview ? btnActive : btn}>
          <Code2 size={14} />
          <span className="hidden sm:inline">SQL</span>
        </button>

        {/* Export dropdown */}
        <div className="relative">
          <button onClick={() => setExportOpen(!exportOpen)} className={btn}>
            <Download size={14} />
            <span className="hidden sm:inline">Export</span>
            <ChevronDown size={11} className="hidden sm:block" />
          </button>
          {exportOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setExportOpen(false)} />
              <div className={`absolute right-0 top-full mt-2 z-50 rounded-lg border py-1.5 min-w-[160px] shadow-xl ${dk ? 'bg-surface border-border' : 'bg-surface-light border-border-light'}`}>
                {[
                  { label: 'SQL file', icon: FileCode, fn: handleExportSql },
                  { label: 'PNG image', icon: Image, fn: handleExportPng },
                  { label: 'SVG image', icon: FileImage, fn: handleExportSvg }
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={item.fn}
                    className={`w-full flex items-center gap-3 text-left px-4 py-2.5 text-xs transition-colors ${
                      dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'
                    }`}
                  >
                    <item.icon size={13} />
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className={`h-5 w-px mx-1 ${dk ? 'bg-border' : 'bg-border-light'}`} />

        <button onClick={() => setTheme(dk ? 'light' : 'dark')} className={btn} title="Toggle theme">
          {dk ? <Sun size={14} /> : <Moon size={14} />}
        </button>
      </div>
    </header>
  );
}
