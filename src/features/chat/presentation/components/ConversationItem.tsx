import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/src/core/theme/colors';
import type { ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import Pressable from '@/src/shared/ui/InteractivePressable';

type Props = {
  conversation: ConversationSummary;
  onPress: (conversation: ConversationSummary) => void;
  onLongPress: (conversation: ConversationSummary, anchor: ContextMenuAnchor) => void;
};

/** Ligne de l'historique : épinglée ou non, titre sur une ligne. */
export default function ConversationItem({ conversation, onPress, onLongPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(conversation)}
      onLongPress={(event) => {
        const { pageX, pageY } = event.nativeEvent;
        onLongPress(conversation, { x: pageX - 20, y: pageY - 10, width: 40, height: 20 });
      }}
      delayLongPress={350}
      feedback={false}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${conversation.title}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons
        name={conversation.isPinned ? 'pin' : 'chatbubble-ellipses-outline'}
        size={18}
        color={conversation.isPinned ? Colors.primary : Colors.textSecondary}
      />
      <Text style={styles.title} numberOfLines={1}>
        {conversation.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  pressed: { backgroundColor: Colors.surface },
  title: { flex: 1, minWidth: 0, marginLeft: 12, fontSize: 14, color: Colors.textPrimary },
});
