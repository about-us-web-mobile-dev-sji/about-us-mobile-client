import { ApiError } from '@/src/core/api/client';
import { authenticatedRequest } from '@/src/core/api/authenticated-request';
import { env } from '@/src/core/config/env';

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

export async function listSchoolResources(search?: string) {
  const espaceId = env.espaceId;
  if (!espaceId) {
    throw new ApiError('Configurez EXPO_PUBLIC_ESPACE_ID pour charger les documents.');
  }

  const query = new URLSearchParams({ espaceId });
  if (search?.trim()) query.set('search', search.trim());
  const result = await authenticatedRequest<{ items: SchoolResource[] }>(
    `/mediatheque?${query.toString()}`,
  );
  if (!result || !Array.isArray(result.items)) {
    throw new ApiError('Le backend a renvoyé une liste de documents invalide.');
  }
  return result.items;
}
