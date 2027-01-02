import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import type { ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  conversation: ConversationSummary;
  /** Conversation ouverte : titre en bleu. */
  active?: boolean;
  onPress: (conversation: ConversationSummary) => void;
  onLongPress: (conversation: ConversationSummary, anchor: ContextMenuAnchor) => void;
};

/** Ligne de l'historique : épinglée ou non, titre sur une ligne. */
export default function ConversationItem({ conversation, active = false, onPress, onLongPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(conversation)}
      onLongPress={(event) => {
        const { pageX, pageY } = event.nativeEvent;
        onLongPress(conversation, { x: pageX - 20, y: pageY - 10, width: 40, height: 20 });
      }}
      delayLongPress={350}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${conversation.title}`}
      className="min-h-11 flex-row items-center px-4 data-[active=true]:bg-card"
    >
      {conversation.isPinned ? <Ionicons name="pin" size={16} color={colors.primary} style={{ marginRight: 8 }} /> : null}
      <Text className={`min-w-0 flex-1 text-base ${active ? 'text-primary' : 'text-foreground'}`} numberOfLines={1}>
        {conversation.title}
      </Text>
    </Pressable>
  );
}
