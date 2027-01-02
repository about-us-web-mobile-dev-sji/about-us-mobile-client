import { ApiError } from '@/src/core/api/client';
import { authenticatedRequest } from '@/src/core/api/authenticated-request';
import { env } from '@/src/core/config/env';
import type {
  DocumentsRepository,
  SchoolResource,
} from '@/src/features/documents/domain/school-resource';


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

/** Implémentation HTTP du port DocumentsRepository. */
export const httpDocumentsRepository: DocumentsRepository = { listSchoolResources };
