import type { AxiosInstance } from 'axios';

import { toHttpError } from '@/src/core/http/http-error';
import type { Document } from '@/src/features/documents/domain/models/document';
import type { DocumentCatalog } from '@/src/features/documents/domain/ports/document.catalog';
import type { MediaListDto } from '@/src/features/documents/infrastructure/http/dto/media.dto';
import { toDocument } from '@/src/features/documents/infrastructure/http/mappers/document.mapper';

/** Adaptateur HTTP du port DocumentCatalog : GET /mediatheque de l'espace configuré. */
export class AxiosDocumentCatalog implements DocumentCatalog {
  constructor(
    private readonly http: AxiosInstance,
    private readonly spaceId: string | undefined,
  ) {}

  async list(search?: string): Promise<Document[]> {
    if (!this.spaceId) throw new Error('Configurez EXPO_PUBLIC_ESPACE_ID pour charger les documents.');
    let body: MediaListDto;
    try {
      const { data } = await this.http.get<MediaListDto>('/mediatheque', {
        params: { espaceId: this.spaceId, ...(search ? { search } : {}) },
      });
      body = data;
    } catch (error) {
      throw toHttpError(error);
    }
    if (!body || !Array.isArray(body.items)) {
      throw new Error('Le backend a renvoyé une liste de documents invalide.');
    }
    return body.items.map(toDocument);
  }
}
