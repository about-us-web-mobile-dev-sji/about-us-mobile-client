import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Pressable from '@/src/shared/ui/InteractivePressable';
import IconButton from '@/src/shared/ui/IconButton';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Colors } from '@/src/core/theme/colors';
import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import { useDocumentSearchViewModel } from '@/src/features/documents/presentation/view-models/use-document-search.view-model';

export default function SearchScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { query, setQuery, clear, documents, loading, error, retry, openDocument, title, emptyMessage } =
    useDocumentSearchViewModel();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Recherche" onBack={() => router.back()} />

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher dans les documents"
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <IconButton
              onPress={clear}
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
          {title}
        </Text>

        {loading && <ActivityIndicator style={styles.status} color={Colors.primary} />}

        {!loading && error && (
          <Pressable
            onPress={retry}
            style={styles.status}
          >
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        )}

        {!loading && !error && documents.length === 0 && (
          <Text style={styles.empty}>{emptyMessage}</Text>
        )}

        {!loading &&
          !error &&
          documents.map((document) => (
            <DocumentRow key={document.id} document={document} onPress={openDocument} iconWidth={28} />
          ))}

        <Text style={styles.historyNote}>
          La recherche dans l’historique des conversations n’est pas encore disponible.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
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
