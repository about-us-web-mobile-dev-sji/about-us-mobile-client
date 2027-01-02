import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import BottomSheet from '@/src/shared/ui/BottomSheet';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  visible: boolean;
  onClose: () => void;
  onShare: () => void;
  onAskAbout: () => void;
};

/** Actions d'un document : partager, poser une question dessus. */
export default function DocumentActionsSheet({ visible, onClose, onShare, onAskAbout }: Props) {
  const { colors } = useTheme();
  const actions = [
    { icon: 'share-outline', label: 'Partager le document', onPress: onShare },
    { icon: 'chatbubble-outline', label: 'Poser une question sur ce document', onPress: onAskAbout },
  ] as const;

  return (
    <BottomSheet visible={visible} title="Actions du document" onClose={onClose}>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          onPress={action.onPress}
          accessibilityRole="button"
          className="h-[52px] flex-row items-center px-5 data-[active=true]:bg-card"
        >
          <Ionicons name={action.icon} size={22} color={colors.text} />
          <Text className="ml-3 text-base text-foreground">{action.label}</Text>
        </Pressable>
      ))}
    </BottomSheet>
  );
}
