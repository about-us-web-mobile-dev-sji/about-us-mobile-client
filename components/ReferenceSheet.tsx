import { useThemedStyles } from '@/services/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/components/BottomSheet';
import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';
import { SCHOOL_DOCUMENTS } from '@/constants/mockData';

type Props = {
  visible: boolean;
  citeLabel: string;
  onClose: () => void;
  onOpenDocument: () => void;
};

export default function ReferenceSheet({
  visible,
  citeLabel,
  onClose,
  onOpenDocument,
}: Props) {
  useThemedStyles(styles);
  const cleanLabel = citeLabel.replace(/\s*\+\d+$/, '');
  const doc =
    SCHOOL_DOCUMENTS.find((d) => d.name.toLowerCase().includes(cleanLabel.toLowerCase())) ??
    SCHOOL_DOCUMENTS[0];
  const page = doc.id === '1' ? 14 : doc.id === '2' ? 8 : 2;

  return (
    <BottomSheet visible={visible} title="Référence" onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <PdfIcon width={32} />
          <View style={styles.info}>
            <Text style={styles.name}>{doc.name}</Text>
            <Text style={styles.meta}>
              {doc.version} · page {page}
            </Text>
          </View>
        </View>

        <View style={styles.excerptBox}>
          <Text style={styles.excerpt}>{doc.excerpt}</Text>
        </View>

        <Pressable
          onPress={onOpenDocument}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Ouvrir le document</Text>
        </Pressable>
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
  info: { flex: 1, marginLeft: 14 },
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
    marginTop: 18,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    backgroundColor: Colors.surface,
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
