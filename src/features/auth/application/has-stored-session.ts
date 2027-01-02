import { getRefreshToken } from '@/src/core/api/session-store';

/** Vrai si un jeton de rafraîchissement est enregistré sur l'appareil. */
export async function hasStoredSession() {
  return Boolean(await getRefreshToken());
}
