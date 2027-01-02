import type { Document } from '@/src/features/documents/domain/models/document';

/** Port vers la médiathèque de l'espace de l'utilisateur. */
export interface DocumentCatalog {
  /** Tous les documents, ou ceux qui correspondent à la recherche. */
  list(search?: string): Promise<Document[]>;
}
