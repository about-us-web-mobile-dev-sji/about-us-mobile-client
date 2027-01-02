import type { DocumentsRepository } from '@/src/features/documents/domain/school-resource';
import { httpDocumentsRepository } from '@/src/features/documents/infrastructure/mediatheque.api';

// Seul endroit qui choisit l'implémentation du port (HTTP aujourd'hui, hors ligne plus tard).
export const documentsRepository: DocumentsRepository = httpDocumentsRepository;
