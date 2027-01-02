// Variables EXPO_PUBLIC_* lues en un seul endroit.
// Expo ne les remplace au build que si elles sont écrites en entier
// (process.env.EXPO_PUBLIC_X), donc pas d'accès dynamique ici.

function optional(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export const env = {
  apiUrl: optional(process.env.EXPO_PUBLIC_API_URL),
  espaceId: optional(process.env.EXPO_PUBLIC_ESPACE_ID),
  googleWebClientId: optional(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID),
  googleIosClientId: optional(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID),
} as const;
