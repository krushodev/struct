import { toPng, toSvg } from 'html-to-image';
import { generateSql } from './sqlGenerators';
import type { Table, Relation, SqlDialect } from '../types';

export function downloadSqlFile(dialect: SqlDialect, tables: Table[], relations: Relation[]): void {
  const sql = generateSql(dialect, tables, relations);
  const blob = new Blob([sql], { type: 'text/sql' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `schema_${dialect}.sql`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportAsPng(element: HTMLElement): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#09090b',
    quality: 1,
    pixelRatio: 2
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'schema.png';
  a.click();
}

export async function exportAsSvg(element: HTMLElement): Promise<void> {
  const dataUrl = await toSvg(element, {
    backgroundColor: '#09090b'
  });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = 'schema.svg';
  a.click();
}
