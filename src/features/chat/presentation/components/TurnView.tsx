import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { Colors } from '@/src/core/theme/colors';
import type { Turn } from '@/src/features/chat/domain/models/turn';
import AnswerMessage from '@/src/features/chat/presentation/components/AnswerMessage';
import MessageActions from '@/src/features/chat/presentation/components/MessageActions';
import SourcesPill from '@/src/features/chat/presentation/components/SourcesPill';
import UserMessage from '@/src/features/chat/presentation/components/UserMessage';
import { formatAnswer } from '@/src/features/chat/presentation/formatters/answer-blocks.formatter';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import Pressable from '@/src/shared/ui/InteractivePressable';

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
    <View style={styles.turn} onLayout={onLayout}>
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
        <View style={styles.generating}>
          <ActivityIndicator color={Colors.primary} />
          <Text style={styles.status}>Recherche dans vos documents…</Text>
        </View>
      )}

      {turn.status === 'failed' && (
        <View style={styles.error}>
          <Text style={styles.errorText}>{turn.error}</Text>
          <Pressable onPress={() => onRetry(turn.id)} accessibilityRole="button">
            <Text style={styles.retry}>Réessayer</Text>
          </Pressable>
        </View>
      )}

      {turn.status === 'stopped' && !turn.answer && <Text style={styles.status}>Réponse interrompue.</Text>}

      {turn.status === 'answered' && (
        <View style={styles.answer}>
          {turn.answer ? (
            <AnswerMessage
              blocks={blocks}
              highlighted={answerHighlighted}
              onLongPress={(anchor) => onAnswerLongPress(turn, anchor)}
              onCitePress={(number) => onCitePress(turn, number)}
            />
          ) : (
            <Text style={styles.status}>Le service n’a pas renvoyé de réponse.</Text>
          )}
          {turn.sources.length > 0 && (
            <View style={styles.sources}>
              <SourcesPill count={turn.sources.length} onPress={() => onOpenSources(turn.id)} />
            </View>
          )}
          <MessageActions
            answerText={turn.answer}
            onRegenerate={() => onRegenerate(turn.id)}
            onOpenSources={() => onOpenSources(turn.id)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  turn: { marginBottom: 32 },
  generating: { marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 12 },
  status: { marginTop: 20, fontSize: 14, color: Colors.textSecondary },
  error: { marginTop: 20, gap: 12 },
  errorText: { fontSize: 14, color: Colors.danger },
  retry: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  answer: { marginTop: 16 },
  sources: { marginTop: 16, marginBottom: 4 },
});
