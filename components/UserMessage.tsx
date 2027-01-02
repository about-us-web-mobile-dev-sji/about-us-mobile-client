import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';

type Props = {
  text: string;
  pendingLabel?: string;
  attachmentName?: string;
};

export default function UserMessage({
  text, pendingLabel, attachmentName 
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.row}>
      {attachmentName ? (
        <View style={styles.attachmentBubble}>
          <PdfIcon width={24} />
          <Text style={styles.attachmentText} numberOfLines={2}>
            {attachmentName}
          </Text>
        </View>
      ) : null}

      {text ? (
        <View style={styles.bubble}>
          <Text style={styles.text}>{text}</Text>
        </View>
      ) : null}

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
  attachmentBubble: {
    maxWidth: '82%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  attachmentText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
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
