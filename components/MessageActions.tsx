import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Share, StyleSheet, View } from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';
import { Colors } from '@/src/core/theme/colors';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ACTIONS: { icon: IconName; label: string }[] = [
  { icon: 'copy-outline', label: 'Copier' },
  { icon: 'share-outline', label: 'Partager' },
  { icon: 'reload-outline', label: 'Régénérer' },
  { icon: 'book-outline', label: 'Voir les sources' },
];

type Props = {
  answerText?: string;
  onRegenerate?: () => void;
  onOpenSources?: () => void;
};

export default function MessageActions({
  answerText = '',
  onRegenerate,
  onOpenSources,
}: Props) {
  useThemedStyles(styles);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const handlePress = async (label: string) => {
    switch (label) {
      case 'Copier':
        try {
          const Clipboard = await import('expo-clipboard');
          await Clipboard.setStringAsync(answerText);
          setCopied(true);
        } catch (error) {
          Alert.alert(
            'Copie indisponible',
            error instanceof Error && error.message.includes('ExpoClipboard')
              ? 'Recréez le build de développement pour activer la copie dans le presse-papiers.'
              : error instanceof Error
                ? error.message
                : 'La réponse n’a pas pu être copiée.',
          );
        }
        break;
      case 'Partager':
        try {
          await Share.share({ message: answerText });
        } catch (error) {
          Alert.alert(
            'Partage impossible',
            error instanceof Error ? error.message : 'La réponse n’a pas pu être partagée.',
          );
        }
        break;
      case 'Régénérer':
        onRegenerate?.();
        break;
      case 'Voir les sources':
        onOpenSources?.();
        break;
    }
  };

  return (
    <View style={styles.row}>
      {ACTIONS.map((action) => {
        const isCopied = action.label === 'Copier' && copied;
        return (
          <IconButton
            key={action.label}
            onPress={() => void handlePress(action.label)}
            size={44}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel={isCopied ? 'Réponse copiée' : action.label}
          >
            <Ionicons
              name={isCopied ? 'checkmark' : action.icon}
              size={20}
              color={isCopied ? Colors.primary : Colors.textPrimary}
            />
          </IconButton>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    marginHorizontal: 2,
    marginVertical: -2,
  },
});
