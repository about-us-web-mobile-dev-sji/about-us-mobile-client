import type { Source } from '@/src/features/chat/domain/models/source';

/** « v3 · page 12 » */
export function formatSourceLocation(source: Source): string {
  return `v${source.version} · page ${source.page}`;
}
