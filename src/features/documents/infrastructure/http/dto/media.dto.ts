/** Élément de GET /mediatheque. */
export type MediaDto = {
  id: string;
  nom: string;
  url: string;
  taille: number;
  typeFichier: string;
  categorie: string;
  createdAt: string;
  espaceId: string;
};

export type MediaListDto = { items: MediaDto[] };
