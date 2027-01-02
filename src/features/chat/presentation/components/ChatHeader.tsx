import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import IconButton from '@/src/shared/ui/IconButton';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { HStack } from '@/src/shared/ui/gluestack/hstack';

type Props = {
  title?: string;
  onMenuPress?: () => void;
  onNewChatPress?: () => void;
  onMorePress?: (anchor: ContextMenuAnchor) => void;
};

/** En-tête du chat : menu, titre, nouveau chat et options de la conversation. */
export default function ChatHeader({ title = 'About-us', onMenuPress, onNewChatPress, onMorePress }: Props) {
  const { colors } = useTheme();
  const sideWidth = onMorePress ? 'w-20' : 'w-10';

  return (
    <HStack className="h-14 items-center justify-between px-4">
      <Box className={`justify-center ${sideWidth}`}>
        <IconButton
          onPress={onMenuPress}
          disabled={!onMenuPress}
          className="-ml-[13px] mr-[9px]"
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le menu"
        >
          <Box className="h-0.5 w-[18px] rounded-sm bg-foreground" />
          <Box className="mt-1.5 h-0.5 w-[18px] rounded-sm bg-foreground" />
        </IconButton>
      </Box>

      <HStack className="min-w-0 flex-1 items-center justify-center">
        <Heading className="max-w-[90%] shrink text-[17px] font-bold text-foreground" numberOfLines={1}>
          {title}
        </Heading>
      </HStack>

      <HStack className={`items-center justify-end ${sideWidth}`}>
        <IconButton
          onPress={onNewChatPress}
          disabled={!onNewChatPress}
          className="-mr-1"
          accessibilityRole="button"
          accessibilityLabel="Nouveau chat"
        >
          <Ionicons name="create-outline" size={24} color={colors.text} />
        </IconButton>
        {onMorePress ? (
          <IconButton
            onPress={(event) => {
              const { pageX, pageY } = event.nativeEvent;
              onMorePress({ x: pageX - 22, y: pageY - 22, width: 44, height: 44 });
            }}
            className="-mr-2.5"
            accessibilityRole="button"
            accessibilityLabel="Options de la conversation"
          >
            <Ionicons name="ellipsis-horizontal" size={22} color={colors.text} />
          </IconButton>
        ) : null}
      </HStack>
    </HStack>
  );
}
