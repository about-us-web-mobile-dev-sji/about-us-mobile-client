import { Ionicons } from '@expo/vector-icons';

import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = { count: number; onPress?: () => void };

// Pictogrammes de documents empilés : rouge (PDF), rouge, bleu.
const ICON_COLORS = ['#E5232D', '#E5232D', '#2F6FE0'];

/** « 3 sources » sous une réponse, comme sur les maquettes. */
export default function SourcesPill({ count, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-8 flex-row items-center gap-2 self-start rounded-full border border-border bg-background px-3 data-[active=true]:opacity-70"
    >
      <HStack className="items-center">
        {ICON_COLORS.slice(0, Math.min(count, ICON_COLORS.length)).map((color, index) => (
          <Ionicons key={index} name="document" size={20} color={color} style={index > 0 ? { marginLeft: -7 } : undefined} />
        ))}
      </HStack>
      <Text className="text-sm text-foreground">
        {count} {count > 1 ? 'sources' : 'source'}
      </Text>
    </Pressable>
  );
}
