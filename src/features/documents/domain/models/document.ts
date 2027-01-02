/** Document de la médiathèque de l'école. */
export type Document = {
  id: string;
  name: string;
  url: string;
  /** Taille en octets. */
  size: number;
  fileType: string;
  category: string;
  createdAt: string;
  spaceId: string;
};

export type DocumentKind = 'pdf' | 'image' | 'document';

/** Nature d'un document, d'après son type de fichier (« application/pdf », « PDF », « image/png »…). */
export function documentKind(document: Pick<Document, 'fileType'>): DocumentKind {
  const type = document.fileType.toLowerCase();
  if (type.includes('pdf')) return 'pdf';
  if (type.startsWith('image') || /\b(png|jpe?g|gif|webp|heic)\b/.test(type)) return 'image';
  return 'document';
}
