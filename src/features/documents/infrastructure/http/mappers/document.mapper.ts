import type { Document } from '@/src/features/documents/domain/models/document';
import type { MediaDto } from '@/src/features/documents/infrastructure/http/dto/media.dto';

export function toDocument(dto: MediaDto): Document {
  return {
    id: dto.id,
    name: dto.nom,
    url: dto.url,
    size: dto.taille,
    fileType: dto.typeFichier,
    category: dto.categorie,
    createdAt: dto.createdAt,
    spaceId: dto.espaceId,
  };
}
