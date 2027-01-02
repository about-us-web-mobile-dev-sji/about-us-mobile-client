import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text } from 'react-native';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  visible: boolean;
  onClose: () => void;
  onShare: () => void;
  onAskAbout: () => void;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function DocumentActionsSheet({
  visible,
  onClose,
  onShare,
  onAskAbout,
}: Props) {
  useThemedStyles(styles);
  const actions: { icon: IconName; label: string; onPress: () => void; danger?: boolean }[] = [
    { icon: 'share-outline', label: 'Partager le document', onPress: onShare },
    { icon: 'chatbubble-outline', label: 'Poser une question sur ce document', onPress: onAskAbout },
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
    marginLeft: 12,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  dangerLabel: { color: Colors.danger },
});
