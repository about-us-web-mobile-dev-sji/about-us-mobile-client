import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { useAnswerActionsViewModel } from '@/src/features/chat/presentation/view-models/use-answer-actions.view-model';
import IconButton from '@/src/shared/ui/IconButton';
import { HStack } from '@/src/shared/ui/gluestack/hstack';

type Props = {
  answerText?: string;
  onRegenerate?: () => void;
  onOpenSources?: () => void;
};

/** Actions sous une réponse : copier, partager, régénérer, voir les sources. */
export default function MessageActions({ answerText = '', onRegenerate, onOpenSources }: Props) {
  const { colors } = useTheme();
  const { copied, copy, share } = useAnswerActionsViewModel(answerText);

  return (
    <HStack className="items-center">
      <IconButton onPress={() => void copy()} className="mx-0.5 -my-0.5" accessibilityRole="button" accessibilityLabel={copied ? 'Réponse copiée' : 'Copier'}>
        <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={20} color={copied ? colors.primary : colors.text} />
      </IconButton>
      <IconButton onPress={() => void share()} className="mx-0.5 -my-0.5" accessibilityRole="button" accessibilityLabel="Partager">
        <Ionicons name="share-outline" size={20} color={colors.text} />
      </IconButton>
      <IconButton onPress={onRegenerate} className="mx-0.5 -my-0.5" accessibilityRole="button" accessibilityLabel="Régénérer">
        <Ionicons name="reload-outline" size={20} color={colors.text} />
      </IconButton>
      <IconButton onPress={onOpenSources} className="mx-0.5 -my-0.5" accessibilityRole="button" accessibilityLabel="Voir les sources">
        <Ionicons name="book-outline" size={20} color={colors.text} />
      </IconButton>
    </HStack>
  );
}
