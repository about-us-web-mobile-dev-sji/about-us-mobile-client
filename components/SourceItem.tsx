import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import PdfIcon from '@/src/shared/ui/PdfIcon';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  name: string;
  meta: string;
  excerpt: string;
  referenceNumber: number;
  onPress?: () => void;
};

export default function SourceItem({
  name,
  meta,
  excerpt,
  referenceNumber,
  onPress,
}: Props) {
  useThemedStyles(styles);
  return (
    <View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <View style={styles.leading}>
          <PdfIcon width={28} />
          <View style={styles.numberBadge}>
            <Text style={styles.numberText}>{referenceNumber}</Text>
          </View>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2}>{name}</Text>
          <Text style={styles.meta}>{meta}</Text>
          {excerpt ? (
            <Text style={styles.excerpt} numberOfLines={4}>
              {excerpt}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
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
  leading: { width: 32, alignItems: 'center' },
  numberBadge: {
    position: 'absolute',
    right: -2,
    bottom: -5,
    minWidth: 17,
    height: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: Colors.primary,
  },
  numberText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  info: { flex: 1, minWidth: 0, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '500', color: Colors.textPrimary },
  meta: { marginTop: 4, fontSize: 13, color: Colors.textSecondary },
  excerpt: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  divider: { height: 1, backgroundColor: Colors.border },
});