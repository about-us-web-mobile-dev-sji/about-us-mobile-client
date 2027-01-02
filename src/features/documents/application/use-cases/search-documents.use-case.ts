import type { Document } from '@/src/features/documents/domain/models/document';
import type { DocumentCatalog } from '@/src/features/documents/domain/ports/document.catalog';

/** Recherche par texte ; une recherche vide renvoie tous les documents. */
export class SearchDocuments {
  constructor(private readonly catalog: DocumentCatalog) {}

  execute(query: string): Promise<Document[]> {
    const search = query.trim();
    return this.catalog.list(search || undefined);
  }
}
