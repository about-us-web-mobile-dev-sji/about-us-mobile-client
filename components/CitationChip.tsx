import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/src/core/theme/colors';

type Props = {
  label: string;
  onPress?: () => void;
};

export default function CitationChip({
  label, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <Text
      onPress={onPress}
      accessibilityRole={onPress ? 'link' : undefined}
      accessibilityLabel={`Ouvrir la référence ${label}`}
      suppressHighlighting
      style={[styles.chip, !onPress && styles.disabled]}
    >
      {` ${label} `}
    </Text>
  );
}

const styles = StyleSheet.create({
  chip: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    borderRadius: 4,
    backgroundColor: Colors.tint,
    color: Colors.primary,
  },
  disabled: { color: Colors.textSecondary },
});
