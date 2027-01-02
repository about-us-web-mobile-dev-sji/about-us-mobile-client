import { useThemedStyles } from '@/src/core/theme/theme';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import Pressable from '@/src/shared/ui/InteractivePressable';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Colors } from '@/src/core/theme/colors';
import type { SchoolResource } from '@/src/features/documents/infrastructure/mediatheque.api';

type Props = {
  visible: boolean;
  onClose: () => void;
  documents: SchoolResource[];
  loading: boolean;
  error: string | null;
  onSelect: (doc: SchoolResource) => void;
};

export default function AttachDocumentSheet({
  visible,
  onClose,
  documents,
  loading,
  error,
  onSelect,
}: Props) {
  useThemedStyles(styles);
  const { height } = useWindowDimensions();

  return (
    <BottomSheet visible={visible} title="Joindre un document" onClose={onClose}>
      <ScrollView
        style={{ maxHeight: Math.min(360, height * 0.62) }}
        contentContainerStyle={styles.content}
      >
        {loading && (
          <View style={styles.status}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.statusText}>Chargement des documents…</Text>
          </View>
        )}
        {error && <Text style={styles.message}>{error}</Text>}
        {!loading && !error && documents.length === 0 && (
          <Text style={styles.message}>Aucun document disponible.</Text>
        )}
        {!loading && !error && documents.map((doc) => (
          <View key={doc.id}>
            <Pressable
              onPress={() => onSelect(doc)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <PdfIcon width={28} />
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {doc.nom}
                </Text>
                <Text style={styles.meta}>
                  {doc.typeFichier} · {formatSize(doc.taille)}
                </Text>
              </View>
            </Pressable>
            <View style={styles.divider} />
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

const styles = StyleSheet.create({
  content: { paddingBottom: 8 },
  row: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, minWidth: 0, marginLeft: 12 },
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
  message: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
  },
  statusText: { fontSize: 14, color: Colors.textSecondary },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
