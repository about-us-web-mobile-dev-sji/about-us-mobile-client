/** Port vers la connexion Google de l'appareil. */
export interface GoogleIdentityProvider {
  /** Faux si les identifiants OAuth ne sont pas configurés pour cette plateforme. */
  isConfigured(): boolean;
  /** Affiche le choix du compte ; `null` si l'utilisateur annule. */
  requestIdToken(): Promise<string | null>;
}
