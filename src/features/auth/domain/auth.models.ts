/** Utilisateur connecté, tel que le renvoie /auth/me. */
export type CurrentUser = {
  id: string;
  email: string;
  globalRole: string;
};

export type CurrentSession = {
  user: CurrentUser;
  subjectId: string;
  sessionId: string;
};

/** Port d'authentification : ce dont l'application a besoin, quelle que soit la source. */
export type AuthRepository = {
  signInWithGoogle(idToken: string): Promise<void>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<CurrentSession>;
};
