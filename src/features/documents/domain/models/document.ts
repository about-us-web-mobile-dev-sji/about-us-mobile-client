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
