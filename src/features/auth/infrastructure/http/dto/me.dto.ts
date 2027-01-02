/** Réponse de GET /auth/me. */
export type MeDto = {
  user: { id: string; email: string; globalRole: string };
  subjectId: string;
  sessionId: string;
};
