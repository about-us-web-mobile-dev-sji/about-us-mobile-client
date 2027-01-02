/** Message d'une erreur pour l'utilisateur, ou le texte de repli. */
export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
