import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import BottomSheet from '@/components/BottomSheet';
import { Colors } from '@/constants/colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  onDownload: () => void;
  onShare: () => void;
  onAskAbout: () => void;
  onDelete: () => void;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function DocumentActionsSheet({
  visible,
  onClose,
  onDownload,
  onShare,
  onAskAbout,
  onDelete,
}: Props) {
  useThemedStyles(styles);
  const actions: { icon: IconName; label: string; onPress: () => void; danger?: boolean }[] = [
    { icon: 'download-outline', label: 'Télécharger hors ligne', onPress: onDownload },
    { icon: 'share-outline', label: 'Partager le document', onPress: onShare },
    { icon: 'chatbubble-outline', label: 'Poser une question sur ce document', onPress: onAskAbout },
    { icon: 'trash-outline', label: 'Supprimer des téléchargements', onPress: onDelete, danger: true },
  ];

  return (
    <BottomSheet visible={visible} title="Actions du document" onClose={onClose}>
      <ActionsList actions={actions} />
    </BottomSheet>
  );
}

function ActionsList({
  actions,
}: {
  actions: { icon: IconName; label: string; onPress: () => void; danger?: boolean }[];
}) {
  return (
    <>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          onPress={action.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Ionicons
            name={action.icon}
            size={22}
            color={action.danger ? Colors.danger : Colors.textPrimary}
          />
          <Text style={[styles.label, action.danger && styles.dangerLabel]}>
            {action.label}
          </Text>
        </Pressable>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  pressed: { backgroundColor: Colors.surface },
  label: {
    marginLeft: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  dangerLabel: { color: Colors.danger },
});
