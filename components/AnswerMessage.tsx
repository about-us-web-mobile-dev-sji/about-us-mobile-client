import { useThemedStyles } from '@/services/theme';
import { StyleSheet, Text, View } from 'react-native';

import CitationChip from '@/components/CitationChip';
import { Colors } from '@/constants/colors';

export type AnswerPart = string | { cite: string };

export type AnswerBlock =
  | { type: 'paragraph'; parts: AnswerPart[] }
  | { type: 'item'; number: number; parts: AnswerPart[] };

type Props = {
  blocks: AnswerBlock[];
  onCitePress?: (cite: string) => void;
};

function Parts({
  parts,
  onCitePress,
}: {
  parts: AnswerPart[];
  onCitePress?: (cite: string) => void;
}) {
  return (
    <Text style={styles.text}>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          part
        ) : (
          <CitationChip
            key={i}
            label={part.cite}
            onPress={onCitePress ? () => onCitePress(part.cite) : undefined}
          />
        ),
      )}
    </Text>
  );
}

export default function AnswerMessage({
  blocks, onCitePress 
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.container}>
      {blocks.map((block, i) =>
        block.type === 'item' ? (
          <View key={i} style={styles.item}>
            <Text style={[styles.text, styles.number]}>{block.number}.</Text>
            <View style={styles.flex}>
              <Parts parts={block.parts} onCitePress={onCitePress} />
            </View>
          </View>
        ) : (
          <Parts key={i} parts={block.parts} onCitePress={onCitePress} />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  flex: { flex: 1 },
  item: { flexDirection: 'row' },
  number: { width: 16 },
  text: {
    fontSize: 16,
    lineHeight: 25,
    color: Colors.textPrimary,
  },
});
