import type { Document } from '@/src/features/documents/domain/models/document';
import { formatFileSize } from '@/src/features/documents/presentation/formatters/file-size.formatter';

/** « 12 nov. » */
function shortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** « 1.2 Mo · 12 nov. », comme sous chaque document des maquettes. */
export function formatDocumentMeta(document: Document): string {
  return [formatFileSize(document.size).replace('.', ','), shortDate(document.createdAt)].filter(Boolean).join(' · ');
}
