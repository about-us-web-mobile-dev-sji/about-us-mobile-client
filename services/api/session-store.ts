import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'about-us.access-token';
const REFRESH_TOKEN_KEY = 'about-us.refresh-token';

let webTokens: { accessToken?: string; refreshToken?: string } = {};

export async function getAccessToken() {
  if (Platform.OS === 'web') return webTokens.accessToken;
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

export async function getRefreshToken() {
  if (Platform.OS === 'web') return webTokens.refreshToken;
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function saveTokens(tokens: {
  accessToken: string;
  refreshToken: string;
}) {
  if (Platform.OS === 'web') {
    webTokens = { ...tokens };
    return;
  }
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
  ]);
}

export async function clearTokens() {
  if (Platform.OS === 'web') {
    webTokens = {};
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
