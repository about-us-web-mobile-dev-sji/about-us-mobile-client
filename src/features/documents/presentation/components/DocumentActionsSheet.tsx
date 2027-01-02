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
  /** Affiché seulement depuis la liste des documents. */
  onOpen?: () => void;
  title?: string;
};

/** Actions d'un document : partager, poser une question dessus. */
export default function DocumentActionsSheet({ visible, onClose, onShare, onAskAbout, onOpen, title = 'Actions du document' }: Props) {
  const { colors } = useTheme();
  const actions = [
    ...(onOpen ? [{ icon: 'document-text-outline' as const, label: 'Ouvrir', onPress: onOpen }] : []),
    { icon: 'create-outline' as const, label: 'Poser une question sur ce document', onPress: onAskAbout },
    { icon: 'share-outline' as const, label: 'Partager', onPress: onShare },
  ];

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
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
