import { useMemo } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import type { Turn } from '@/src/features/chat/domain/models/turn';
import AnswerMessage from '@/src/features/chat/presentation/components/AnswerMessage';
import MessageActions from '@/src/features/chat/presentation/components/MessageActions';
import SourcesPill from '@/src/features/chat/presentation/components/SourcesPill';
import UserMessage from '@/src/features/chat/presentation/components/UserMessage';
import { formatAnswer } from '@/src/features/chat/presentation/formatters/answer-blocks.formatter';
import { formatCitationLabel } from '@/src/features/chat/presentation/formatters/source.formatter';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import { Box } from '@/src/shared/ui/gluestack/box';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  turn: Turn;
  editing: boolean;
  questionHighlighted: boolean;
  answerHighlighted: boolean;
  onLayout: (event: LayoutChangeEvent) => void;
  onQuestionLongPress: (turn: Turn, anchor: ContextMenuAnchor) => void;
  onAnswerLongPress: (turn: Turn, anchor: ContextMenuAnchor) => void;
  onCancelEdit: () => void;
  onSubmitEdit: (turnId: string, question: string) => void;
  onRetry: (turnId: string) => void;
  onRegenerate: (turnId: string) => void;
  onOpenSources: (turnId: string) => void;
  onCitePress: (turn: Turn, number: number) => void;
};

/** Une question et, selon son statut, l'attente, l'erreur ou la réponse. */
export default function TurnView({
  turn,
  editing,
  questionHighlighted,
  answerHighlighted,
  onLayout,
  onQuestionLongPress,
  onAnswerLongPress,
  onCancelEdit,
  onSubmitEdit,
  onRetry,
  onRegenerate,
  onOpenSources,
  onCitePress,
}: Props) {
  const blocks = useMemo(() => formatAnswer(turn.answer, turn.sources.length), [turn.answer, turn.sources.length]);

  return (
    <Box className="mb-8" onLayout={onLayout}>
      <UserMessage
        text={turn.question}
        attachmentName={turn.attachment?.documentName}
        highlighted={questionHighlighted}
        editing={editing}
        onCancelEdit={onCancelEdit}
        onSubmitEdit={(question) => onSubmitEdit(turn.id, question)}
        onLongPress={(anchor) => onQuestionLongPress(turn, anchor)}
      />

      {turn.status === 'pending' && (
        <HStack className="mt-6 items-center gap-3">
          <Spinner className="text-primary" />
          <Text className="text-sm text-muted-foreground">Recherche dans vos documents…</Text>
        </HStack>
      )}

      {turn.status === 'failed' && (
        <VStack className="mt-5 gap-3">
          <Text className="text-sm text-destructive">{turn.error}</Text>
          <Pressable onPress={() => onRetry(turn.id)} accessibilityRole="button">
            <Text className="text-sm font-semibold text-primary">Réessayer</Text>
          </Pressable>
        </VStack>
      )}

      {turn.status === 'stopped' && !turn.answer && (
        <Text className="mt-5 text-sm text-muted-foreground">Réponse interrompue.</Text>
      )}

      {turn.status === 'answered' && (
        <Box className="mt-4">
          {turn.answer ? (
            <AnswerMessage
              blocks={blocks}
              highlighted={answerHighlighted}
              onLongPress={(anchor) => onAnswerLongPress(turn, anchor)}
              onCitePress={(number) => onCitePress(turn, number)}
              citationLabel={(number) => formatCitationLabel(turn.sources, number)}
            />
          ) : (
            <Text className="mt-5 text-sm text-muted-foreground">Le service n’a pas renvoyé de réponse.</Text>
          )}
          {turn.sources.length > 0 && (
            <Box className="mb-1 mt-4">
              <SourcesPill count={turn.sources.length} onPress={() => onOpenSources(turn.id)} />
            </Box>
          )}
          <MessageActions
            answerText={turn.answer}
            onRegenerate={() => onRegenerate(turn.id)}
            onOpenSources={() => onOpenSources(turn.id)}
          />
        </Box>
      )}
    </Box>
  );
}
