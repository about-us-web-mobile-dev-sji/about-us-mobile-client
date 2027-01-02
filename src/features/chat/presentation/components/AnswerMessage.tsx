import AnswerParts from '@/src/features/chat/presentation/components/AnswerParts';
import type { AnswerBlock } from '@/src/features/chat/presentation/formatters/answer-blocks.formatter';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import { useElementAnchor } from '@/src/shared/ui/use-element-anchor';
import { Box } from '@/src/shared/ui/gluestack/box';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  blocks: AnswerBlock[];
  onCitePress?: (index: number) => void;
  citationLabel?: (index: number) => string;
  onLongPress?: (anchor: ContextMenuAnchor) => void;
  highlighted?: boolean;
};

const HEADING_CLASS = {
  1: 'mt-1.5 text-[21px] font-bold leading-[29px] text-foreground',
  2: 'mt-1.5 text-[19px] font-bold leading-[27px] text-foreground',
  3: 'mt-1.5 text-[17px] font-bold leading-[25px] text-foreground',
} as const;

/** Réponse de l'assistant : titres, paragraphes, listes ; appui long pour le menu. */
export default function AnswerMessage({ blocks, onCitePress, citationLabel, onLongPress, highlighted }: Props) {
  const { ref: answerRef, measure: measureAnswer } = useElementAnchor();
  const content = (
    <VStack className="gap-3">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return <AnswerParts key={index} parts={block.parts} onCitePress={onCitePress} citationLabel={citationLabel} className={HEADING_CLASS[block.level]} />;
        }
        if (block.type === 'ordered' || block.type === 'bullet') {
          return (
            <HStack key={index} className="items-start gap-2">
              <Text className="min-w-[18px] pt-px text-base font-semibold leading-[25px] text-primary">
                {block.type === 'ordered' ? `${block.number}.` : '•'}
              </Text>
              <Box className="flex-1">
                <AnswerParts parts={block.parts} onCitePress={onCitePress} citationLabel={citationLabel} />
              </Box>
            </HStack>
          );
        }
        return <AnswerParts key={index} parts={block.parts} onCitePress={onCitePress} citationLabel={citationLabel} />;
      })}
    </VStack>
  );

  if (!onLongPress) return content;

  return (
    <Box ref={answerRef}>
    <Pressable
      // Le menu s'ancre sous la réponse (ou au-dessus s'il n'y a pas la place).
      onLongPress={() => measureAnswer(onLongPress)}
      delayLongPress={350}
      className={highlighted ? 'opacity-90' : undefined}
      accessibilityRole="button"
      accessibilityLabel="Réponse de l'assistant"
    >
      {content}
    </Pressable>
    </Box>
  );
}
