import type { Document } from '@/src/features/documents/domain/models/document';
import type { DocumentCatalog } from '@/src/features/documents/domain/ports/document.catalog';

export class ListDocuments {
  constructor(private readonly catalog: DocumentCatalog) {}

  execute(): Promise<Document[]> {
    return this.catalog.list();
  }
}
