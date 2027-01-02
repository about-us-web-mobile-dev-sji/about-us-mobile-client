import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = { count: number; onPress?: () => void };

// Pictogrammes de documents empilés : rouge (PDF), rouge, bleu.
const ICON_COLORS = ['#E5232D', '#E5232D', '#2F6FE0'];

/** « Contexte trouvé · 3 extraits » sous une réponse. */
export default function SourcesPill({ count, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="min-h-9 flex-row items-center gap-2 self-start rounded-2xl border border-border bg-background px-3 data-[active=true]:opacity-70"
    >
      <HStack className="items-center">
        {ICON_COLORS.slice(0, Math.min(count, ICON_COLORS.length)).map((color, index) => (
          <Ionicons key={index} name="document" size={20} color={color} style={index > 0 ? { marginLeft: -7 } : undefined} />
        ))}
      </HStack>
      <Text className="text-sm text-foreground">
        Contexte trouvé · {count} {count > 1 ? 'extraits' : 'extrait'}
      </Text>
      <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
    </Pressable>
  );
}
