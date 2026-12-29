import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  text: string;
  pendingLabel?: string;
};

export default function UserMessage({ text, pendingLabel }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.bubble}>
        <Text style={styles.text}>{text}</Text>
      </View>

      {pendingLabel ? (
        <View style={styles.pending}>
          <Ionicons name="time-outline" size={16} color={Colors.textPrimary} />
          <Text style={styles.pendingText}>{pendingLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: Colors.tint,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  pending: {
    marginTop: 8,
    marginRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pendingText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});