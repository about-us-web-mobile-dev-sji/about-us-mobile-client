import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/src/core/theme/colors';

type Props = { width?: number };

export default function PdfIcon({
  width = 32 
}: Props) {
  useThemedStyles(styles);
  const height = width * 1.25;

  return (
    <View
      style={[
        styles.icon,
        { width, height, borderRadius: width * 0.16, paddingBottom: width * 0.19 },
      ]}
    >
      <View
        style={[
          styles.corner,
          { width: width * 0.34, height: width * 0.34, borderBottomLeftRadius: width * 0.12 },
        ]}
      />
      <Text style={[styles.label, { fontSize: width * 0.28 }]}>PDF</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  label: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
});