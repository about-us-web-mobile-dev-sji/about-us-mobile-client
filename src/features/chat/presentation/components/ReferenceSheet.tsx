import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import Pressable from '@/src/shared/ui/InteractivePressable';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Colors } from '@/src/core/theme/colors';
import type { Source } from '@/src/features/chat/domain/models/source';
import { formatSourceLocation } from '@/src/features/chat/presentation/formatters/source.formatter';

type Props = {
  visible: boolean;
  source: Source | null;
  referenceNumber: number | null;
  onClose: () => void;
  onOpenDocument: () => void;
};

export default function ReferenceSheet({
  visible,
  source,
  referenceNumber,
  onClose,
  onOpenDocument,
}: Props) {
  useThemedStyles(styles);
  return (
    <BottomSheet
      visible={visible}
      title={`Référence ${referenceNumber ?? ''}`.trim()}
      onClose={onClose}
    >
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <PdfIcon width={32} />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={2}>
              {source?.documentName ?? 'Source de la réponse'}
            </Text>
            <Text style={styles.meta}>
              {source ? formatSourceLocation(source) : 'Référence citée'}
            </Text>
          </View>
        </View>

        <View style={styles.excerptBox}>
          <Text style={styles.excerptLabel}>Extrait utilisé par l’assistant</Text>
          <Text style={styles.excerpt}>
            {source?.excerpt || 'Aucun extrait détaillé n’a été fourni par le service.'}
          </Text>
        </View>

        {source?.documentId ? (
          <Pressable
            onPress={onOpenDocument}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonLabel}>Ouvrir le document</Text>
          </Pressable>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: { flex: 1, minWidth: 0, marginLeft: 12 },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  excerptBox: {
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  excerptLabel: {
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: Colors.textSecondary,
  },
  excerpt: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textPrimary,
  },
  button: {
    marginTop: 20,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  pressed: { opacity: 0.85 },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
