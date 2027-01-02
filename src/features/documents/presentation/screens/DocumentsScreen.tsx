import { useThemedStyles } from '@/src/core/theme/theme';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Pressable from '@/src/shared/ui/InteractivePressable';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Colors } from '@/src/core/theme/colors';
import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import { useDocumentsViewModel } from '@/src/features/documents/presentation/view-models/use-documents.view-model';

export default function DocumentsScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { documents, loading, error, reload, openDocument } = useDocumentsViewModel();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Documents" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.caption}>Documents de votre école</Text>

        {loading && (
          <ActivityIndicator style={styles.status} color={Colors.primary} />
        )}
        {error && (
          <Pressable onPress={reload} style={styles.status}>
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        )}
        {!loading && !error && documents.length === 0 && (
          <Text style={styles.status}>Aucun document disponible.</Text>
        )}

        {!loading && !error && documents.length > 0 && <View style={styles.list}>
          {documents.map((document, index) => (
            <View key={document.id}>
              <DocumentRow document={document} onPress={openDocument} />
              {index < documents.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>}
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  caption: {
    marginTop: 8,
    marginHorizontal: 16,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  status: {
    marginHorizontal: 16,
    marginTop: 24,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  error: { color: Colors.danger, textAlign: 'center' },
  retry: { marginTop: 8, color: Colors.primary, textAlign: 'center' },
  list: {
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
