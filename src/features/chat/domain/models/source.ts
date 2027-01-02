/** Passage d'un document cité sous une réponse. */
export type Source = {
  id: string;
  documentId?: string;
  documentName: string;
  version: number;
  page: number;
  excerpt: string;
};
