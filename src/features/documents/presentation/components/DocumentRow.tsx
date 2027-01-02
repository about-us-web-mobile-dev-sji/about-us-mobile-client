import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/src/core/theme/colors';
import type { Document } from '@/src/features/documents/domain/models/document';
import { formatDocumentMeta } from '@/src/features/documents/presentation/formatters/document-meta.formatter';
import Pressable from '@/src/shared/ui/InteractivePressable';
import PdfIcon from '@/src/shared/ui/PdfIcon';

type Props = {
  document: Document;
  onPress: (document: Document) => void;
  iconWidth?: number;
  showChevron?: boolean;
};

/** Ligne d'un document : icône, nom, type et taille. */
export default function DocumentRow({ document, onPress, iconWidth, showChevron = true }: Props) {
  return (
    <Pressable
      onPress={() => onPress(document)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <PdfIcon width={iconWidth} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {document.name}
        </Text>
        <Text style={styles.meta}>{formatDocumentMeta(document)}</Text>
      </View>
      {showChevron && <Ionicons name="chevron-forward" size={20} color={Colors.muted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '500', color: Colors.textPrimary },
  meta: { marginTop: 3, fontSize: 13, color: Colors.textSecondary },
});
