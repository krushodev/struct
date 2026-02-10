import { useState, useCallback } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useSchemaStore } from './store/useSchemaStore';
import { Sidebar } from './components/Sidebar/Sidebar';
import { SchemaCanvas } from './components/Canvas/SchemaCanvas';
import { Toolbar } from './components/UI/Toolbar';
import { SqlPreview } from './components/UI/SqlPreview';

function App() {
  const showSqlPreview = useSchemaStore(s => s.showSqlPreview);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = useCallback(() => setSidebarOpen(v => !v), []);

  return (
    <ReactFlowProvider>
      <div className="flex flex-col h-full w-full">
        <Toolbar sidebarOpen={sidebarOpen} onToggleSidebar={toggleSidebar} />

        <div className="flex flex-1 min-h-0 relative">
          {/* Mobile overlay */}
          {sidebarOpen && <div className="sidebar-overlay hidden max-md:block" onClick={() => setSidebarOpen(false)} />}

          {/* Sidebar */}
          {sidebarOpen && (
            <div className="sidebar-panel">
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </div>
          )}

          {/* Canvas */}
          <div className="flex-1 min-w-0">
            <SchemaCanvas />
          </div>

          {/* SQL Preview */}
          {showSqlPreview && (
            <div className="sql-panel">
              <SqlPreview />
            </div>
          )}
        </div>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
