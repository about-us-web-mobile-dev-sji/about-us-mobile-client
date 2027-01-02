import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import IconButton from '@/src/shared/ui/IconButton';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  onSearch?: () => void;
};

/** En-tête de la fiche document : retour, titre et sous-titre, recherche. */
export default function DocumentHeader({ title, subtitle, onBack, onSearch }: Props) {
  const { colors } = useTheme();
  return (
    <HStack className="h-14 items-center bg-background px-4">
      <IconButton onPress={onBack} className="-mx-2.5" accessibilityRole="button" accessibilityLabel="Retour">
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </IconButton>
      <VStack className="ml-4 min-w-0 flex-1">
        <Heading className="text-[17px] font-bold text-foreground" numberOfLines={1}>
          {title}
        </Heading>
        <Text className="mt-px text-xs text-muted-foreground" numberOfLines={1}>
          {subtitle}
        </Text>
      </VStack>
      <IconButton
        onPress={onSearch}
        disabled={!onSearch}
        className="-mx-2.5"
        accessibilityRole="button"
        accessibilityLabel="Rechercher dans le document"
      >
        <Ionicons name="search-outline" size={24} color={colors.text} />
      </IconButton>
    </HStack>
  );
}
