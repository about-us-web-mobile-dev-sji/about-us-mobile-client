/** Passage cité, tel que l'API le renvoie. */
export type ReferenceDto = {
  resourceId: string;
  espaceId: string;
  version: number;
  page: number;
  text: string;
  nom?: string;
};
