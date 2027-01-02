import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PdfIcon from '@/src/shared/ui/PdfIcon';
import Pressable from '@/src/shared/ui/InteractivePressable';
import IconButton from '@/src/shared/ui/IconButton';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Colors } from '@/src/core/theme/colors';
import { listSchoolResources, type SchoolResource } from '@/src/features/documents/infrastructure/mediatheque.api';

export default function SearchScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      listSchoolResources(query)
        .then((resources) => {
          if (active) setDocuments(resources);
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(
              cause instanceof Error
                ? cause.message
                : 'Impossible de rechercher dans la médiathèque.',
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, refresh]);

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Recherche" onBack={() => router.back()} />

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={(value) => {
              setLoading(true);
              setError(null);
              setQuery(value);
            }}
            placeholder="Rechercher dans les documents"
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <IconButton
              onPress={() => setQuery('')}
              size={44}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Effacer la recherche"
            >
              <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
            </IconButton>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>
          {query.trim() ? 'Résultats dans la médiathèque' : 'Documents de votre école'}
        </Text>

        {loading && <ActivityIndicator style={styles.status} color={Colors.primary} />}

        {!loading && error && (
          <Pressable
            onPress={() => {
              setLoading(true);
              setError(null);
              setRefresh((value) => value + 1);
            }}
            style={styles.status}
          >
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        )}

        {!loading && !error && documents.length === 0 && (
          <Text style={styles.empty}>
            {query.trim()
              ? `Aucun document ne correspond à « ${query.trim()} ».`
              : 'Aucun document n’est disponible dans cette médiathèque.'}
          </Text>
        )}

        {!loading &&
          !error &&
          documents.map((doc) => (
            <Pressable
              key={doc.id}
              onPress={() =>
                router.push({
                  pathname: '/document',
                  params: { resourceId: doc.id, title: doc.nom, url: doc.url },
                })
              }
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <PdfIcon width={28} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {doc.nom}
                </Text>
                <Text style={styles.rowMeta}>
                  {doc.typeFichier} · {formatSize(doc.taille)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
            </Pressable>
          ))}

        <Text style={styles.historyNote}>
          La recherche dans l’historique des conversations n’est pas encore disponible.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchWrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  searchBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 8,
    borderRadius: 24,
    backgroundColor: Colors.inputBackground,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  clearButton: { marginHorizontal: -13 },
  content: { paddingBottom: 32 },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  status: { marginHorizontal: 16, marginTop: 24, textAlign: 'center' },
  error: { color: Colors.danger, textAlign: 'center' },
  retry: { marginTop: 8, color: Colors.primary, textAlign: 'center' },
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  pressed: { backgroundColor: Colors.surface },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, color: Colors.textPrimary },
  rowMeta: { marginTop: 3, fontSize: 13, color: Colors.textSecondary },
  empty: {
    marginHorizontal: 24,
    marginTop: 28,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  historyNote: {
    marginHorizontal: 16,
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
});
