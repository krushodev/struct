export type SqlDialect = 'postgresql' | 'mysql' | 'sqlite' | 'sqlserver';

export interface Column {
  id: string;
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNotNull: boolean;
  isUnique: boolean;
  defaultValue: string;
  references?: {
    tableId: string;
    columnId: string;
  };
}

export interface Table {
  id: string;
  name: string;
  columns: Column[];
  position: { x: number; y: number };
}

export interface Relation {
  id: string;
  sourceTableId: string;
  sourceColumnId: string;
  targetTableId: string;
  targetColumnId: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

export interface SchemaState {
  tables: Table[];
  relations: Relation[];
  selectedTableId: string | null;
  dialect: SqlDialect;
  theme: 'dark' | 'light';
  showSqlPreview: boolean;
}

export const DATA_TYPES: Record<SqlDialect, string[]> = {
  postgresql: [
    'SERIAL', 'BIGSERIAL', 'INTEGER', 'BIGINT', 'SMALLINT',
    'NUMERIC', 'REAL', 'DOUBLE PRECISION', 'DECIMAL',
    'VARCHAR(255)', 'TEXT', 'CHAR(1)',
    'BOOLEAN',
    'DATE', 'TIME', 'TIMESTAMP', 'TIMESTAMPTZ',
    'UUID', 'JSON', 'JSONB', 'BYTEA',
  ],
  mysql: [
    'INT AUTO_INCREMENT', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT',
    'DECIMAL', 'FLOAT', 'DOUBLE',
    'VARCHAR(255)', 'TEXT', 'CHAR(1)', 'MEDIUMTEXT', 'LONGTEXT',
    'BOOLEAN',
    'DATE', 'TIME', 'DATETIME', 'TIMESTAMP',
    'JSON', 'BLOB', 'ENUM',
  ],
  sqlite: [
    'INTEGER', 'REAL', 'TEXT', 'BLOB', 'NUMERIC',
  ],
  sqlserver: [
    'INT IDENTITY(1,1)', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT',
    'DECIMAL', 'FLOAT', 'REAL', 'MONEY',
    'NVARCHAR(255)', 'NTEXT', 'NCHAR(1)', 'VARCHAR(MAX)',
    'BIT',
    'DATE', 'TIME', 'DATETIME', 'DATETIME2', 'DATETIMEOFFSET',
    'UNIQUEIDENTIFIER', 'XML', 'VARBINARY(MAX)',
  ],
};
