import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/colors';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ACTIONS: { icon: IconName; label: string; muted?: boolean }[] = [
  { icon: 'copy-outline', label: 'Copier' },
  { icon: 'thumbs-up-outline', label: 'J’aime' },
  { icon: 'thumbs-down-outline', label: 'Je n’aime pas' },
  { icon: 'share-outline', label: 'Partager' },
  { icon: 'reload-outline', label: 'Régénérer' },
  { icon: 'ellipsis-horizontal', label: 'Plus', muted: true },
];

export default function MessageActions() {
  return (
    <View style={styles.row}>
      {ACTIONS.map((action) => (
        <Pressable
          key={action.label}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <Ionicons
            name={action.icon}
            size={action.muted ? 18 : 20}
            color={action.muted ? Colors.muted : Colors.textPrimary}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    width: 48,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});