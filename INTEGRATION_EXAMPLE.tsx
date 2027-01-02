/**
 * EXEMPLE D'INTÉGRATION DES SERVICES
 * 
 * Ce fichier montre comment intégrer et utiliser tous les services
 * créés dans l'application About Us Mobile.
 */

// ============================================================================
// 1. CONFIGURATION DANS _layout.tsx
// ============================================================================

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import {
  ThemeProvider,
  LanguageProvider,
  PreferencesProvider,
  NetworkProvider,
  AccessibilityProvider,
  localDatabase,
} from '@/services';

export default function RootLayout() {
  // Initialiser la base de données au démarrage
  useEffect(() => {
    const initDatabase = async () => {
      try {
        await localDatabase.initialize();
        console.log('Database initialized successfully');
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    };

    initDatabase();
  }, []);

  return (
    <ThemeProvider>
      <LanguageProvider>
        <AccessibilityProvider>
          <NetworkProvider>
            <PreferencesProvider>
              <Stack>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="chat" options={{ headerShown: false }} />
                {/* autres écrans */}
              </Stack>
            </PreferencesProvider>
          </NetworkProvider>
        </AccessibilityProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

// ============================================================================
// 2. EXEMPLE D'ÉCRAN DE CHAT AVEC TOUS LES SERVICES
// ============================================================================

import { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList } from 'react-native';
import {
  useTheme,
  useLanguage,
  useNetwork,
  usePreferences,
  useAccessibility,
  localDatabase,
  offlineQueue,
  syncService,
  shareService,
  filePicker,
  secureStorage,
} from '@/services';
import type { Message } from '@/services';

export default function ChatScreen({ conversationId }: { conversationId: string }) {
  const { colors, mode } = useTheme();
  const { t } = useLanguage();
  const { isOnline } = useNetwork();
  const { preferences } = usePreferences();
  const { getFontSize, isScreenReaderEnabled } = useAccessibility();

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  // Charger les messages depuis la base de données
  useEffect(() => {
    loadMessages();
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const msgs = await localDatabase.getMessages(conversationId);
      setMessages(msgs);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  // Synchroniser au retour de la connexion
  useEffect(() => {
    if (isOnline) {
      const sync = async () => {
        await syncService.autoSync(isOnline, {
          sendMessage: async (message) => {
            // Appeler votre API backend
            await api.sendMessage(message);
          },
        });
        // Recharger les messages après sync
        await loadMessages();
      };
      sync();
    }
  }, [isOnline]);

  // Envoyer un message
  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const message: Message = {
      id: `msg_${Date.now()}`,
      conversationId,
      role: 'user',
      content: inputText.trim(),
      createdAt: Date.now(),
      status: isOnline ? 'sent' : 'pending',
    };

    try {
      setLoading(true);

      // Sauvegarder dans la base de données locale
      await localDatabase.saveMessage(message);

      if (isOnline) {
        // Envoyer au backend si en ligne
        await api.sendMessage(message);
      } else {
        // Mettre en file d'attente si hors ligne
        await offlineQueue.queueMessage({
          id: message.id,
          conversationId: message.conversationId,
          content: message.content,
          createdAt: message.createdAt,
        });
      }

      setInputText('');
      await loadMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setLoading(false);
    }
  };

  // Joindre un fichier
  const attachFile = async () => {
    try {
      const file = await filePicker.pickDocument();
      if (file) {
        console.log('File selected:', file);
        // Uploader le fichier ou l'ajouter au message
      }
    } catch (error) {
      console.error('Failed to pick file:', error);
    }
  };

  // Prendre une photo
  const takePhoto = async () => {
    try {
      const photo = await filePicker.takePhoto();
      if (photo) {
        console.log('Photo taken:', photo);
        // Uploader la photo ou l'ajouter au message
      }
    } catch (error) {
      console.error('Failed to take photo:', error);
    }
  };

  // Partager une conversation
  const shareConversation = async () => {
    try {
      await shareService.shareConversation(
        messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        'Ma conversation',
      );
    } catch (error) {
      console.error('Failed to share conversation:', error);
    }
  };

  // Copier un message
  const copyMessage = async (content: string) => {
    try {
      await shareService.copyToClipboard(content);
      // Afficher un toast de confirmation
    } catch (error) {
      console.error('Failed to copy message:', error);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Indicateur de connexion */}
      {!isOnline && (
        <View style={{ padding: 8, backgroundColor: colors.danger }}>
          <Text style={{ color: '#FFF', textAlign: 'center' }}>
            {t('offline.mode')}
          </Text>
        </View>
      )}

      {/* Liste des messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onLongPress={() => copyMessage(item.content)}
            style={{
              padding: 12,
              marginVertical: 4,
              backgroundColor:
                item.role === 'user' ? colors.primary : colors.surface,
              borderRadius: 8,
              alignSelf: item.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
            }}
          >
            <Text
              style={{
                color: item.role === 'user' ? '#FFF' : colors.text,
                fontSize: getFontSize(16),
              }}
            >
              {item.content}
            </Text>
            {item.status === 'pending' && (
              <Text style={{ fontSize: getFontSize(12), color: colors.textMuted }}>
                {t('message.pending')}
              </Text>
            )}
          </TouchableOpacity>
        )}
      />

      {/* Zone de saisie */}
      <View
        style={{
          flexDirection: 'row',
          padding: 12,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <TouchableOpacity onPress={attachFile} style={{ padding: 8 }}>
          <Text>📎</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={takePhoto} style={{ padding: 8 }}>
          <Text>📷</Text>
        </TouchableOpacity>

        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder={t('chat.input.placeholder')}
          style={{
            flex: 1,
            padding: 8,
            backgroundColor: colors.surface,
            borderRadius: 8,
            fontSize: getFontSize(16),
            color: colors.text,
          }}
          editable={!loading}
        />

        <TouchableOpacity
          onPress={sendMessage}
          disabled={loading || !inputText.trim()}
          style={{
            padding: 8,
            backgroundColor: colors.primary,
            borderRadius: 8,
            marginLeft: 8,
          }}
        >
          <Text style={{ color: '#FFF' }}>
            {loading ? '...' : '➤'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ============================================================================
// 3. EXEMPLE D'ÉCRAN DE PARAMÈTRES
// ============================================================================

import { ScrollView, Switch } from 'react-native';

export function SettingsScreen() {
  const { mode, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { settings, updateSettings } = useAccessibility();
  const { preferences, updatePreferences } = usePreferences();

  return (
    <ScrollView style={{ flex: 1 }}>
      {/* Thème */}
      <View style={{ padding: 16 }}>
        <Text>{t('settings.theme')}</Text>
        <TouchableOpacity onPress={() => setTheme('light')}>
          <Text>{t('settings.theme.light')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTheme('dark')}>
          <Text>{t('settings.theme.dark')}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setTheme('system')}>
          <Text>{t('settings.theme.system')}</Text>
        </TouchableOpacity>
      </View>

      {/* Langue */}
      <View style={{ padding: 16 }}>
        <Text>{t('settings.language')}</Text>
        <TouchableOpacity onPress={() => setLanguage('fr')}>
          <Text>Français</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setLanguage('en')}>
          <Text>English</Text>
        </TouchableOpacity>
      </View>

      {/* Accessibilité */}
      <View style={{ padding: 16 }}>
        <Text>{t('settings.accessibility.fontSize')}</Text>
        <TouchableOpacity
          onPress={() => updateSettings({ fontSize: 'small' })}
        >
          <Text>Small</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateSettings({ fontSize: 'normal' })}
        >
          <Text>Normal</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateSettings({ fontSize: 'large' })}
        >
          <Text>Large</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => updateSettings({ fontSize: 'xlarge' })}
        >
          <Text>Extra Large</Text>
        </TouchableOpacity>
      </View>

      {/* Contraste */}
      <View style={{ padding: 16, flexDirection: 'row' }}>
        <Text>{t('settings.accessibility.contrast')}</Text>
        <Switch
          value={settings.contrast === 'high'}
          onValueChange={(value) =>
            updateSettings({ contrast: value ? 'high' : 'normal' })
          }
        />
      </View>

      {/* Téléchargement automatique */}
      <View style={{ padding: 16, flexDirection: 'row' }}>
        <Text>{t('settings.preferences.autoDownload')}</Text>
        <Switch
          value={preferences.autoDownloadDocuments}
          onValueChange={(value) =>
            updatePreferences({ autoDownloadDocuments: value })
          }
        />
      </View>

      {/* Retour haptique */}
      <View style={{ padding: 16, flexDirection: 'row' }}>
        <Text>{t('settings.preferences.hapticFeedback')}</Text>
        <Switch
          value={preferences.hapticFeedback}
          onValueChange={(value) =>
            updatePreferences({ hapticFeedback: value })
          }
        />
      </View>
    </ScrollView>
  );
}

// ============================================================================
// 4. API BACKEND (exemple)
// ============================================================================

import { secureStorage } from '@/services';

class API {
  private baseUrl = 'https://api.example.com';

  async sendMessage(message: Message) {
    const token = await secureStorage.getToken('access');
    if (!token) throw new Error('Not authenticated');

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    return response.json();
  }

  async login(email: string, password: string) {
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    await secureStorage.saveSession({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return data;
  }

  async logout() {
    await secureStorage.clearAllTokens();
  }
}

const api = new API();
export default api;

// ============================================================================
// 5. EXEMPLE DE RECHERCHE LOCALE
// ============================================================================

import { localSearch } from '@/services';
import type { SearchResult } from '@/services';

export function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const { colors } = useTheme();
  const { getFontSize } = useAccessibility();

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    const searchResults = await localSearch.search(searchQuery);
    setResults(searchResults);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        value={query}
        onChangeText={(text) => {
          setQuery(text);
          handleSearch(text);
        }}
        placeholder="Rechercher..."
        style={{
          padding: 12,
          backgroundColor: colors.surface,
          fontSize: getFontSize(16),
        }}
      />

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={{ padding: 12 }}>
            <Text style={{ fontSize: getFontSize(16), color: colors.text }}>
              {item.title}
            </Text>
            <Text style={{ fontSize: getFontSize(14), color: colors.textMuted }}>
              {item.snippet}
            </Text>
            <Text style={{ fontSize: getFontSize(12), color: colors.textMuted }}>
              Type: {item.type} • Pertinence: {item.relevance}%
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
