import type { Document } from '@/src/features/documents/domain/models/document';
import { formatFileSize } from '@/src/features/documents/presentation/formatters/file-size.formatter';

/** « PDF · 2 Ko » */
export function formatDocumentMeta(document: Document): string {
  return `${document.fileType} · ${formatFileSize(document.size)}`;
}
