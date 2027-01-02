import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';

type Props = {
  name: string;
  size: string;
  showDivider?: boolean;
  onPress?: () => void;
  onMorePress?: () => void;
};

export default function DownloadItem({
  name,
  size,
  showDivider = true,
  onPress,
  onMorePress,
}: Props) {
  useThemedStyles(styles);
  return (
    <View>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <PdfIcon />

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.meta}>
            <Text style={styles.metaText}>{size} · Disponible hors ligne</Text>
            <Ionicons name="checkmark" size={14} color={Colors.textSecondary} />
          </View>
        </View>

        <Pressable
          onPress={onMorePress}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Options pour ${name}`}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={Colors.muted} />
        </Pressable>
      </Pressable>
      {showDivider && <View style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, marginLeft: 14, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '500', color: Colors.textPrimary },
  meta: { marginTop: 3, flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 13, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border },
});
