import { useCallback, useRef, useMemo, useState, useEffect } from 'react';
import { ReactFlow, Background, Controls, MiniMap, BackgroundVariant, useNodesState, useEdgesState, type Connection, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useSchemaStore } from '../../store/useSchemaStore';
import { TableNode } from './TableNode';
import { RelationshipModal } from '../UI/RelationshipModal';
import type { Table } from '../../types';

const nodeTypes = { tableNode: TableNode };

function tablesToNodes(tables: Table[], selectedId: string | null): Node[] {
  return tables.map(table => ({
    id: table.id,
    type: 'tableNode',
    position: table.position,
    selected: table.id === selectedId,
    data: { table }
  }));
}

function relationsToEdges(
  relations: {
    id: string;
    sourceTableId: string;
    sourceColumnId: string;
    targetTableId: string;
    targetColumnId: string;
  }[]
): Edge[] {
  return relations.map(r => ({
    id: r.id,
    source: r.sourceTableId,
    sourceHandle: `${r.sourceColumnId}-source`,
    target: r.targetTableId,
    targetHandle: `${r.targetColumnId}-target`,
    type: 'smoothstep',
    animated: true,
    style: { strokeWidth: 2 }
  }));
}

export function SchemaCanvas() {
  const tables = useSchemaStore(s => s.tables);
  const relations = useSchemaStore(s => s.relations);
  const selectedTableId = useSchemaStore(s => s.selectedTableId);
  const updateTablePosition = useSchemaStore(s => s.updateTablePosition);
  const selectTable = useSchemaStore(s => s.selectTable);
  const addRelation = useSchemaStore(s => s.addRelation);
  const removeRelation = useSchemaStore(s => s.removeRelation);
  const theme = useSchemaStore(s => s.theme);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);

  const derivedNodes = useMemo(() => tablesToNodes(tables, selectedTableId), [tables, selectedTableId]);
  const derivedEdges = useMemo(() => relationsToEdges(relations), [relations]);

  const [nodes, setNodes, onNodesChange] = useNodesState(derivedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(derivedEdges);

  useEffect(() => {
    setNodes(derivedNodes);
  }, [derivedNodes, setNodes]);

  useEffect(() => {
    setEdges(derivedEdges);
  }, [derivedEdges, setEdges]);

  const handleNodeDragStop = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      updateTablePosition(node.id, node.position);
    },
    [updateTablePosition]
  );

  const handleConnect = useCallback((connection: Connection) => {
    setPendingConnection(connection);
  }, []);

  const handleConfirmRelation = useCallback(
    (type: 'one-to-one' | 'one-to-many' | 'many-to-many') => {
      if (!pendingConnection) return;

      const sourceHandle = pendingConnection.sourceHandle ?? '';
      const targetHandle = pendingConnection.targetHandle ?? '';
      const sourceColumnId = sourceHandle.replace('-source', '');
      const targetColumnId = targetHandle.replace('-target', '');

      addRelation({
        sourceTableId: pendingConnection.source!,
        sourceColumnId,
        targetTableId: pendingConnection.target!,
        targetColumnId,
        type
      });

      setPendingConnection(null);
    },
    [pendingConnection, addRelation]
  );

  const handlePaneClick = useCallback(() => {
    selectTable(null);
  }, [selectTable]);

  const handleEdgesDelete = useCallback(
    (deletedEdges: Edge[]) => {
      for (const edge of deletedEdges) {
        removeRelation(edge.id);
      }
    },
    [removeRelation]
  );

  const isDark = theme === 'dark';

  return (
    <div ref={reactFlowWrapper} className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeDragStop={handleNodeDragStop}
        onEdgesDelete={handleEdgesDelete}
        onConnect={handleConnect}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color={isDark ? '#27272a' : '#d4d4d8'} />
        <Controls showInteractive={false} />
        <MiniMap nodeColor={isDark ? '#6366f1' : '#818cf8'} maskColor={isDark ? 'rgba(9,9,11,0.8)' : 'rgba(250,250,250,0.8)'} className={isDark ? '!bg-surface' : '!bg-surface-light'} />
      </ReactFlow>

      {pendingConnection && <RelationshipModal onConfirm={handleConfirmRelation} onCancel={() => setPendingConnection(null)} />}
    </div>
  );
}
