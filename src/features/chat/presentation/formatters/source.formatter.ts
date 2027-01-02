import type { Source } from '@/src/features/chat/domain/models/source';

/** « v3 · page 12 » */
export function formatSourceLocation(source: Source): string {
  return `v${source.version} · page ${source.page}`;
}

/** Étiquette courte d'une citation dans le texte : premier mot du document (« Règlement »). */
export function formatCitationLabel(sources: Source[], number: number): string {
  const name = sources[number - 1]?.documentName.trim();
  return name ? name.split(/\s+/)[0] : String(number);
}
