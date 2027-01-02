import { useThemedStyles } from '@/services/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';

type Props = {
  name: string;
  meta: string;
  excerpt: string;
  onPress?: () => void;
};

export default function SourceItem({
  name, meta, excerpt, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <PdfIcon width={28} />
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.meta}>{meta}</Text>
          <Text style={styles.excerpt}>{excerpt}</Text>
        </View>
      </Pressable>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, marginLeft: 14 },
  name: { fontSize: 17, fontWeight: '500', color: Colors.textPrimary },
  meta: { marginTop: 4, fontSize: 13, color: Colors.textSecondary },
  excerpt: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  divider: { height: 1, backgroundColor: Colors.border },
});