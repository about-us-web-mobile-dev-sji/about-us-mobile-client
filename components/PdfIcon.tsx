import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

export default function PdfIcon() {
  return (
    <View style={styles.icon}>
      <View style={styles.corner} />
      <Text style={styles.label}>PDF</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 32,
    height: 40,
    borderRadius: 5,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 11,
    height: 11,
    borderBottomLeftRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  label: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});