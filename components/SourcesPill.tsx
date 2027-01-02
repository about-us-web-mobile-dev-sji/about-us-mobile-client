import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  count: number;
  onPress?: () => void;
};

const ICON_COLORS = ['#E5232D', '#E5232D', '#2F6FE0'];

export default function SourcesPill({
  count, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <View style={styles.icons}>
        {ICON_COLORS.map((color, i) => (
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
        {count} {count > 1 ? 'sources' : 'source'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.sourceBorder,
    backgroundColor: Colors.background,
  },
  pressed: { opacity: 0.6 },
  icons: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -7 },
  label: { fontSize: 13.5, color: Colors.textPrimary },
});