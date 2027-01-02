/** Document de la médiathèque de l'école. */
export type SchoolResource = {
  id: string;
  nom: string;
  url: string;
  taille: number;
  typeFichier: string;
  categorie: string;
  createdAt: string;
  espaceId: string;
};

/** Port de la médiathèque : ce dont l'application a besoin, quelle que soit la source. */
export type DocumentsRepository = {
  listSchoolResources(search?: string): Promise<SchoolResource[]>;
};
