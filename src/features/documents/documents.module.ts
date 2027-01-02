import type { AxiosInstance } from 'axios';

import { FindDocument } from '@/src/features/documents/application/use-cases/find-document.use-case';
import { ListDocuments } from '@/src/features/documents/application/use-cases/list-documents.use-case';
import { SearchDocuments } from '@/src/features/documents/application/use-cases/search-documents.use-case';
import { AxiosDocumentCatalog } from '@/src/features/documents/infrastructure/http/axios-document.catalog';

/** Composition de la feature documents. */
export function createDocumentsModule({ http, spaceId }: { http: AxiosInstance; spaceId?: string }) {
  const catalog = new AxiosDocumentCatalog(http, spaceId);
  return {
    listDocuments: new ListDocuments(catalog),
    searchDocuments: new SearchDocuments(catalog),
    findDocument: new FindDocument(catalog),
  };
}

export type DocumentsModule = ReturnType<typeof createDocumentsModule>;
