import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  count: number;
  onPress?: () => void;
};

const ICON_COLORS = ['#E5232D', '#E5232D', '#2F6FE0'];

export default function SourcesPill({ count, onPress }: Props) {
  useThemedStyles(styles);
  const visibleIcons = ICON_COLORS.slice(0, Math.min(count, ICON_COLORS.length));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <View style={styles.icons}>
        {visibleIcons.map((color, i) => (
          <Ionicons
            key={i}
            name="document"
            size={20}
            color={color}
            style={i > 0 ? styles.overlap : undefined}
          />
        ))}
      </View>
      <Text style={styles.label}>
        Contexte trouvé · {count} {count > 1 ? 'extraits' : 'extrait'}
      </Text>
      <Ionicons name="chevron-down" size={16} color={Colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.sourceBorder,
    backgroundColor: Colors.background,
  },
  pressed: { opacity: 0.72 },
  icons: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -7 },
  label: { fontSize: 14, color: Colors.textPrimary },
});