import { http } from '@/src/app.module';
import { toHttpError } from '@/src/core/http/http-error';

// Passage provisoire à axios : cet adaptateur est réécrit à l'étape suivante.
async function authenticatedRequest<T>(
  url: string,
  init: { method?: string; body?: string; signal?: AbortSignal } = {},
): Promise<T> {
  try {
    const { data } = await http.request<T>({
      url,
      method: init.method ?? 'GET',
      data: init.body,
      signal: init.signal,
    });
    return data;
  } catch (error) {
    throw toHttpError(error);
  }
}
import { env } from '@/src/core/config/env';
import type {
  DocumentsRepository,
  SchoolResource,
} from '@/src/features/documents/domain/school-resource';


export async function listSchoolResources(search?: string) {
  const espaceId = env.espaceId;
  if (!espaceId) {
    throw new Error('Configurez EXPO_PUBLIC_ESPACE_ID pour charger les documents.');
  }

  const query = new URLSearchParams({ espaceId });
  if (search?.trim()) query.set('search', search.trim());
  const result = await authenticatedRequest<{ items: SchoolResource[] }>(
    `/mediatheque?${query.toString()}`,
  );
  if (!result || !Array.isArray(result.items)) {
    throw new Error('Le backend a renvoyé une liste de documents invalide.');
  }
  return result.items;
}

/** Implémentation HTTP du port DocumentsRepository. */
export const httpDocumentsRepository: DocumentsRepository = { listSchoolResources };
