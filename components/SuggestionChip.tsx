import { useThemedStyles } from '@/services/theme';
import { StyleSheet, Text } from 'react-native';

import Pressable from '@/components/InteractivePressable';
import { Colors } from '@/constants/colors';

type Props = {
  label: string;
  onPress: () => void;
};

export default function SuggestionChip({
  label, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    height: 38,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 19,
    backgroundColor: Colors.surface,
  },
  pressed: { opacity: 0.6 },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
});