import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  name: string;
  meta: string;
  excerpt: string;
  referenceNumber: number;
  onPress?: () => void;
};

/** Une source citée : document, emplacement, extrait. */
export default function SourceItem({ name, meta, excerpt, referenceNumber, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Box>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        className="flex-row items-start px-4 py-4 data-[active=true]:bg-card"
      >
        <Box className="w-8 items-center">
          <PdfIcon width={28} />
          <Box className="absolute -bottom-[5px] -right-0.5 h-[17px] min-w-[17px] items-center justify-center rounded-full bg-primary">
            <Text className="text-[10px] font-bold text-primary-foreground">{referenceNumber}</Text>
          </Box>
        </Box>
        <VStack className="ml-3 min-w-0 flex-1">
          <Text className="text-base font-medium text-foreground" numberOfLines={2}>
            {name}
          </Text>
          <Text className="mt-1 text-[13px] text-muted-foreground">{meta}</Text>
          {excerpt ? (
            <Text className="mt-2 text-sm leading-5 text-muted-foreground" numberOfLines={4}>
              {excerpt}
            </Text>
          ) : null}
        </VStack>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
      <Divider className="bg-border" />
    </Box>
  );
}
