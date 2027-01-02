/** Utilisateur connecté. */
export type CurrentUser = {
  id: string;
  email: string;
  /** Rôle global, par exemple `SUPER_ADMIN` ou `USER`. */
  role: string;
};
