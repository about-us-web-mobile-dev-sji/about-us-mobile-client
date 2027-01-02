import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PdfIcon from '@/src/shared/ui/PdfIcon';
import Pressable from '@/src/shared/ui/InteractivePressable';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Colors } from '@/src/core/theme/colors';
import { listSchoolResources, type SchoolResource } from '@/src/features/documents/infrastructure/mediatheque.api';

export default function DocumentsScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = () => {
    setLoading(true);
    setError(null);
    listSchoolResources()
      .then(setDocuments)
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : 'Impossible de charger les documents.',
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    listSchoolResources()
      .then((resources) => {
        if (active) setDocuments(resources);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : 'Impossible de charger les documents.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Documents" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.caption}>Documents de votre école</Text>

        {loading && (
          <ActivityIndicator style={styles.status} color={Colors.primary} />
        )}
        {error && (
          <Pressable onPress={loadDocuments} style={styles.status}>
            <Text style={styles.error}>{error}</Text>
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        )}
        {!loading && !error && documents.length === 0 && (
          <Text style={styles.status}>Aucun document disponible.</Text>
        )}

        {!loading && !error && documents.length > 0 && <View style={styles.list}>
          {documents.map((doc, i) => (
            <View key={doc.id}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/document',
                    params: { resourceId: doc.id, title: doc.nom, url: doc.url },
                  })
                }
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <PdfIcon />
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>
                    {doc.nom}
                  </Text>
                  <Text style={styles.meta}>
                    {doc.typeFichier} · {formatSize(doc.taille)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
              </Pressable>
              {i < documents.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>}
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
  row: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, minWidth: 0, marginLeft: 12, marginRight: 12 },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  meta: {
    marginTop: 3,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
