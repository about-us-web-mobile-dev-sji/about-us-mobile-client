/** Réponse de POST /auth/mobile/login/google et /auth/mobile/refresh (champs utilisés). */
export type SessionTokensDto = {
  accessToken: string;
  refreshToken: string;
};
