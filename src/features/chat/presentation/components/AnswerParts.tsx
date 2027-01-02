import CitationChip from '@/src/features/chat/presentation/components/CitationChip';
import type { AnswerPart } from '@/src/features/chat/presentation/formatters/answer-blocks.formatter';
import { Text } from '@/src/shared/ui/gluestack/text';

const FORMAT_CLASS = {
  bold: 'font-bold',
  italic: 'italic',
  code: 'bg-card font-mono text-sm text-primary',
} as const;

type Props = {
  parts: AnswerPart[];
  onCitePress?: (index: number) => void;
  /** Texte affiché pour la citation n° `index`. */
  citationLabel?: (index: number) => string;
  className?: string;
};

/** Une ligne de réponse : texte mis en forme et numéros de sources cliquables. */
export default function AnswerParts({ parts, onCitePress, citationLabel = String, className = 'text-base leading-[25px] text-foreground' }: Props) {
  return (
    <Text className={className}>
      {parts.map((part, index) =>
        part.type === 'citation' ? (
          <CitationChip
            key={`citation-${index}`}
            label={citationLabel(part.index)}
            onPress={onCitePress ? () => onCitePress(part.index) : undefined}
          />
        ) : (
          <Text key={`text-${index}`} className={part.format ? FORMAT_CLASS[part.format] : undefined}>
            {part.text}
          </Text>
        ),
      )}
    </Text>
  );
}
