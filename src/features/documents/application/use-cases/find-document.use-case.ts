import { DocumentNotFoundError } from '@/src/features/documents/domain/errors/document-not-found.error';
import type { Document } from '@/src/features/documents/domain/models/document';
import type { DocumentCatalog } from '@/src/features/documents/domain/ports/document.catalog';

/** Retrouve un document par son identifiant (l'API n'a pas de route par identifiant). */
export class FindDocument {
  constructor(private readonly catalog: DocumentCatalog) {}

  async execute(documentId: string): Promise<Document> {
    const document = (await this.catalog.list()).find((item) => item.id === documentId);
    if (!document) throw new DocumentNotFoundError();
    return document;
  }
}
