/**
 * Port consommé par l'intercepteur axios. Implémenté par la feature auth,
 * qui seule sait où sont les jetons, comment les rafraîchir et que faire
 * quand la session a expiré.
 */
export type AccessTokenSource = {
  getAccessToken(): Promise<string | null>;
  /** Rafraîchit la session ; `false` si elle ne peut pas l'être. */
  refresh(): Promise<boolean>;
};
