import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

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

type Props = {
  answerText?: string;
  onRegenerate?: () => void;
  onOpenSources?: () => void;
  onSave?: () => void;
};

export default function MessageActions({
  answerText = '',
  onRegenerate,
  onOpenSources,
  onSave,
}: Props) {
  useThemedStyles(styles);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const handlePress = (label: string) => {
    switch (label) {
      case 'Copier':
        Alert.alert('Copié', 'La réponse a été copiée (simulation).');
        break;
      case 'J’aime':
        setFeedback((prev) => (prev === 'up' ? null : 'up'));
        break;
      case 'Je n’aime pas':
        setFeedback((prev) => (prev === 'down' ? null : 'down'));
        break;
      case 'Partager':
        Share.share({ message: answerText }).catch(() => {});
        break;
      case 'Régénérer':
        onRegenerate?.();
        break;
      case 'Plus':
        Alert.alert('Actions de la réponse', undefined, [
          { text: 'Enregistrer la réponse', onPress: () => onSave?.() },
          { text: 'Voir les sources', onPress: () => onOpenSources?.() },
          { text: 'Annuler', style: 'cancel' },
        ]);
        break;
    }
  };

  return (
    <View style={styles.row}>
      {ACTIONS.map((action) => {
        const active =
          (action.label === 'J’aime' && feedback === 'up') ||
          (action.label === 'Je n’aime pas' && feedback === 'down');
        const color = active
          ? Colors.primary
          : action.muted
            ? Colors.muted
            : Colors.textPrimary;
        return (
          <Pressable
            key={action.label}
            onPress={() => handlePress(action.label)}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <Ionicons name={action.icon} size={action.muted ? 18 : 20} color={color} />
          </Pressable>
        );
      })}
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
