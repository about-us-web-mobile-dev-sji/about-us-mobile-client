import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/src/core/theme/colors';

type Props = {
  total: number;
  activeIndex: number;
};

export default function PaginationDots({
  total, activeIndex 
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.row} accessibilityRole="progressbar">
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[styles.dot, i === activeIndex ? styles.active : styles.inactive]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { height: 6, borderRadius: 3 },
  active: { width: 18, backgroundColor: Colors.primary },
  inactive: { width: 6, backgroundColor: Colors.dotInactive },
});