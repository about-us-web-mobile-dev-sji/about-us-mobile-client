import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { Share } from 'react-native';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

const COPIED_FEEDBACK_MS = 1500;

/** Copier et partager une réponse, avec un retour « copié » pendant 1,5 s. */
export function useAnswerActionsViewModel(answerText: string) {
  const dialog = useDialog();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = useCallback(async () => {
    try {
      await Clipboard.setStringAsync(answerText);
      setCopied(true);
    } catch (error) {
      dialog.alert(
        'Copie indisponible',
        error instanceof Error && error.message.includes('ExpoClipboard')
          ? 'Recréez le build de développement pour activer la copie dans le presse-papiers.'
          : error instanceof Error
            ? error.message
            : 'La réponse n’a pas pu être copiée.',
      );
    }
  }, [answerText, dialog]);

  const share = useCallback(async () => {
    await Share.share({ message: answerText }).catch((error: unknown) =>
      dialog.alert('Partage impossible', error instanceof Error ? error.message : 'La réponse n’a pas pu être partagée.'),
    );
  }, [answerText, dialog]);

  return { copied, copy, share };
}
