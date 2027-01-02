import { useThemedStyles } from '@/src/core/theme/theme';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import CitationChip from '@/src/features/chat/presentation/components/CitationChip';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';
import type { AnswerBlock, AnswerPart } from '@/src/features/chat/presentation/formatters/answer-blocks.formatter';

type Props = {
  blocks: AnswerBlock[];
  onCitePress?: (index: number) => void;
  onLongPress?: (anchor: { x: number; y: number; width: number; height: number }) => void;
  highlighted?: boolean;
};

function Parts({
  parts,
  onCitePress,
  style,
}: {
  parts: AnswerPart[];
  onCitePress?: (index: number) => void;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text style={style ?? styles.text}>
      {parts.map((part, index) =>
        part.type === 'citation' ? (
          <CitationChip
            key={`citation-${index}`}
            label={String(part.index)}
            onPress={onCitePress ? () => onCitePress(part.index) : undefined}
          />
        ) : (
          <Text
            key={`text-${index}`}
            style={part.format ? styles[part.format] : undefined}
          >
            {part.text}
          </Text>
        ),
      )}
    </Text>
  );
}

export default function AnswerMessage({ blocks, onCitePress, onLongPress, highlighted }: Props) {
  useThemedStyles(styles);
  const content = (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          return (
            <View
              key={`heading-${index}`}
            >
              <Parts
                parts={block.parts}
                onCitePress={onCitePress}
                style={[
                styles.text,
                styles.heading,
                block.level === 1
                  ? styles.heading1
                  : block.level === 2
                    ? styles.heading2
                    : styles.heading3,
                ]}
              />
            </View>
          );
        }

        if (block.type === 'ordered' || block.type === 'bullet') {
          return (
            <View key={`list-${index}`} style={styles.listRow}>
              <Text style={styles.listMarker}>
                {block.type === 'ordered' ? `${block.number}.` : '•'}
              </Text>
              <View style={styles.listContent}>
                <Parts parts={block.parts} onCitePress={onCitePress} />
              </View>
            </View>
          );
        }

        return (
          <View key={`paragraph-${index}`}>
            <Parts parts={block.parts} onCitePress={onCitePress} />
          </View>
        );
      })}
    </View>
  );

  if (!onLongPress) return content;

  return (
    <Pressable
      feedback={false}
      onLongPress={(e) => {
        const { pageX, pageY } = e.nativeEvent;
        onLongPress({ x: pageX - 1, y: pageY - 1, width: 2, height: 2 });
      }}
      delayLongPress={350}
      style={highlighted ? styles.highlighted : undefined}
      accessibilityRole="button"
      accessibilityLabel="Réponse de l'assistant"
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  highlighted: { opacity: 0.92 },
  text: {
    fontSize: 16,
    lineHeight: 25,
    color: Colors.textPrimary,
  },
  heading: {
    marginTop: 6,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  heading1: { fontSize: 21, lineHeight: 29 },
  heading2: { fontSize: 19, lineHeight: 27 },
  heading3: { fontSize: 17, lineHeight: 25 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  code: {
    fontFamily: 'monospace',
    fontSize: 14,
    color: Colors.primary,
    backgroundColor: Colors.surface,
  },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  listMarker: {
    minWidth: 18,
    paddingTop: 1,
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '600',
    color: Colors.primary,
  },
  listContent: { flex: 1 },
});
