import type { Source } from '@/src/features/chat/domain/models/source';
import type { ReferenceDto } from '@/src/features/chat/infrastructure/http/dto/reference.dto';

export function toSources(references: ReferenceDto[] = []): Source[] {
  return references.map((reference) => ({
    id: `${reference.resourceId}-${reference.version}-${reference.page}`,
    documentId: reference.resourceId,
    documentName: reference.nom ?? 'Document',
    version: reference.version,
    page: reference.page,
    excerpt: reference.text,
  }));
}
