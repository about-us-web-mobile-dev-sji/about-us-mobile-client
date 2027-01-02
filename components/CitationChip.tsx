import { useThemedStyles } from '@/services/theme';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  label: string;
  onPress?: () => void;
};

export default function CitationChip({
  label, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.chip}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    marginLeft: 4,
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 11,
    backgroundColor: Colors.tint,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.primary,
  },
});
