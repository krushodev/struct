import type { Table, Column, Relation, SqlDialect } from '../types';

interface SqlGenerator {
  generate(tables: Table[], relations: Relation[]): string;
}

function escapeId(name: string, quote: string): string {
  return `${quote}${name}${quote}`;
}

function buildColumnConstraints(col: Column, isPkInline: boolean): string {
  const parts: string[] = [];
  if (isPkInline && col.isPrimaryKey) parts.push('PRIMARY KEY');
  if (col.isNotNull && !col.isPrimaryKey) parts.push('NOT NULL');
  if (col.isUnique) parts.push('UNIQUE');
  if (col.defaultValue) parts.push(`DEFAULT ${col.defaultValue}`);
  return parts.join(' ');
}

function buildForeignKeys(table: Table, relations: Relation[], allTables: Table[], quote: string): string[] {
  const fks: string[] = [];
  for (const rel of relations) {
    if (rel.sourceTableId !== table.id) continue;
    const targetTable = allTables.find(t => t.id === rel.targetTableId);
    const sourceCol = table.columns.find(c => c.id === rel.sourceColumnId);
    const targetCol = targetTable?.columns.find(c => c.id === rel.targetColumnId);
    if (targetTable && sourceCol && targetCol) {
      fks.push(
        `  CONSTRAINT ${escapeId(`fk_${table.name}_${sourceCol.name}`, quote)} FOREIGN KEY (${escapeId(sourceCol.name, quote)}) REFERENCES ${escapeId(targetTable.name, quote)}(${escapeId(targetCol.name, quote)})`
      );
    }
  }
  return fks;
}

// ─── PostgreSQL ──────────────────────────────────────────────
class PostgreSqlGenerator implements SqlGenerator {
  generate(tables: Table[], relations: Relation[]): string {
    if (tables.length === 0) return '-- No tables defined yet';
    const q = '"';
    const statements: string[] = [];

    for (const table of tables) {
      const lines: string[] = [];
      const pks = table.columns.filter(c => c.isPrimaryKey);
      const inlinePk = pks.length <= 1;

      for (const col of table.columns) {
        const constraints = buildColumnConstraints(col, inlinePk);
        lines.push(`  ${escapeId(col.name, q)} ${col.dataType}${constraints ? ' ' + constraints : ''}`);
      }

      if (!inlinePk && pks.length > 0) {
        lines.push(`  PRIMARY KEY (${pks.map(c => escapeId(c.name, q)).join(', ')})`);
      }

      const fks = buildForeignKeys(table, relations, tables, q);
      lines.push(...fks);

      statements.push(`CREATE TABLE ${escapeId(table.name, q)} (\n${lines.join(',\n')}\n);`);
    }

    return statements.join('\n\n');
  }
}

// ─── MySQL ───────────────────────────────────────────────────
class MySqlGenerator implements SqlGenerator {
  generate(tables: Table[], relations: Relation[]): string {
    if (tables.length === 0) return '-- No tables defined yet';
    const q = '`';
    const statements: string[] = [];

    for (const table of tables) {
      const lines: string[] = [];
      const pks = table.columns.filter(c => c.isPrimaryKey);
      const inlinePk = pks.length <= 1;

      for (const col of table.columns) {
        const constraints = buildColumnConstraints(col, inlinePk);
        lines.push(`  ${escapeId(col.name, q)} ${col.dataType}${constraints ? ' ' + constraints : ''}`);
      }

      if (!inlinePk && pks.length > 0) {
        lines.push(`  PRIMARY KEY (${pks.map(c => escapeId(c.name, q)).join(', ')})`);
      }

      const fks = buildForeignKeys(table, relations, tables, q);
      lines.push(...fks);

      statements.push(`CREATE TABLE ${escapeId(table.name, q)} (\n${lines.join(',\n')}\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);
    }

    return statements.join('\n\n');
  }
}

// ─── SQLite ──────────────────────────────────────────────────
class SqliteGenerator implements SqlGenerator {
  generate(tables: Table[], relations: Relation[]): string {
    if (tables.length === 0) return '-- No tables defined yet';
    const q = '"';
    const statements: string[] = [];

    for (const table of tables) {
      const lines: string[] = [];
      const pks = table.columns.filter(c => c.isPrimaryKey);
      const inlinePk = pks.length <= 1;

      for (const col of table.columns) {
        const dtype = col.dataType;
        if (col.isPrimaryKey && dtype === 'INTEGER') {
          lines.push(`  ${escapeId(col.name, q)} INTEGER PRIMARY KEY AUTOINCREMENT`);
          continue;
        }
        const constraints = buildColumnConstraints(col, inlinePk);
        lines.push(`  ${escapeId(col.name, q)} ${dtype}${constraints ? ' ' + constraints : ''}`);
      }

      if (!inlinePk && pks.length > 0) {
        lines.push(`  PRIMARY KEY (${pks.map(c => escapeId(c.name, q)).join(', ')})`);
      }

      const fks = buildForeignKeys(table, relations, tables, q);
      lines.push(...fks);

      statements.push(`CREATE TABLE ${escapeId(table.name, q)} (\n${lines.join(',\n')}\n);`);
    }

    return 'PRAGMA foreign_keys = ON;\n\n' + statements.join('\n\n');
  }
}

// ─── SQL Server ──────────────────────────────────────────────
class SqlServerGenerator implements SqlGenerator {
  generate(tables: Table[], relations: Relation[]): string {
    if (tables.length === 0) return '-- No tables defined yet';
    const q = '[';
    const qc = ']';
    const statements: string[] = [];

    const esc = (name: string) => `${q}${name}${qc}`;

    for (const table of tables) {
      const lines: string[] = [];
      const pks = table.columns.filter(c => c.isPrimaryKey);
      const inlinePk = pks.length <= 1;

      for (const col of table.columns) {
        const parts: string[] = [];
        if (inlinePk && col.isPrimaryKey) parts.push('PRIMARY KEY');
        if (col.isNotNull && !col.isPrimaryKey) parts.push('NOT NULL');
        if (col.isUnique) parts.push('UNIQUE');
        if (col.defaultValue) parts.push(`DEFAULT ${col.defaultValue}`);
        const constraints = parts.join(' ');
        lines.push(`  ${esc(col.name)} ${col.dataType}${constraints ? ' ' + constraints : ''}`);
      }

      if (!inlinePk && pks.length > 0) {
        lines.push(`  PRIMARY KEY (${pks.map(c => esc(c.name)).join(', ')})`);
      }

      // FK for SQL Server
      for (const rel of relations) {
        if (rel.sourceTableId !== table.id) continue;
        const targetTable = tables.find(t => t.id === rel.targetTableId);
        const sourceCol = table.columns.find(c => c.id === rel.sourceColumnId);
        const targetCol = targetTable?.columns.find(c => c.id === rel.targetColumnId);
        if (targetTable && sourceCol && targetCol) {
          lines.push(`  CONSTRAINT ${esc(`fk_${table.name}_${sourceCol.name}`)} FOREIGN KEY (${esc(sourceCol.name)}) REFERENCES ${esc(targetTable.name)}(${esc(targetCol.name)})`);
        }
      }

      statements.push(`CREATE TABLE ${esc(table.name)} (\n${lines.join(',\n')}\n);\nGO`);
    }

    return statements.join('\n\n');
  }
}

// ─── Strategy Map ────────────────────────────────────────────
const generators: Record<SqlDialect, SqlGenerator> = {
  postgresql: new PostgreSqlGenerator(),
  mysql: new MySqlGenerator(),
  sqlite: new SqliteGenerator(),
  sqlserver: new SqlServerGenerator()
};

export function generateSql(dialect: SqlDialect, tables: Table[], relations: Relation[]): string {
  return generators[dialect].generate(tables, relations);
}

export function getDialectLabel(dialect: SqlDialect): string {
  const labels: Record<SqlDialect, string> = {
    postgresql: 'PostgreSQL',
    mysql: 'MySQL',
    sqlite: 'SQLite',
    sqlserver: 'SQL Server'
  };
  return labels[dialect];
}
