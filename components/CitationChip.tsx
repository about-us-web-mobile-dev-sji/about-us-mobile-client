import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = { label: string };

export default function CitationChip({ label }: Props) {
  return (
    <View style={styles.chip}>
      <Text style={styles.label}>{label}</Text>
    </View>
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