import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = { message: string };

export default function OfflineBanner({ message }: Props) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: Colors.offlineBackground,
  },
  text: {
    fontSize: 13,
    color: Colors.offlineText,
  },
});