import { useThemedStyles } from '@/services/theme';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/components/BottomSheet';
import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';
import { SCHOOL_DOCUMENTS, type SchoolDocument } from '@/constants/mockData';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (doc: SchoolDocument) => void;
};

export default function AttachDocumentSheet({
  visible, onClose, onSelect 
}: Props) {
  useThemedStyles(styles);
  return (
    <BottomSheet visible={visible} title="Joindre un document" onClose={onClose}>
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        {SCHOOL_DOCUMENTS.map((doc) => (
          <View key={doc.id}>
            <Pressable
              onPress={() => onSelect(doc)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <PdfIcon width={28} />
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={1}>
                  {doc.name}
                </Text>
                <Text style={styles.meta}>
                  {doc.version} · {doc.size}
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

const styles = StyleSheet.create({
  list: { maxHeight: 360 },
  content: { paddingBottom: 8 },
  row: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, marginLeft: 14 },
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
