import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
};

/** État vide centré : pictogramme, titre, explication et une action. */
export default function EmptyState({ icon, title, description, actionLabel, onAction }: Props) {
  const { colors } = useTheme();
  return (
    <VStack className="flex-1 items-center justify-center px-8 pb-12">
      <Box className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Ionicons name={icon} size={30} color={colors.primary} />
      </Box>
      <Heading className="mt-5 text-center text-lg font-bold text-foreground">{title}</Heading>
      <Text className="mt-2 text-center text-sm leading-[21px] text-muted-foreground">{description}</Text>
      <Button className="mt-6 h-auto rounded-3xl px-5 py-3" onPress={onAction}>
        <ButtonText className="text-[15px] font-semibold text-primary-foreground">{actionLabel}</ButtonText>
      </Button>
    </VStack>
  );
}
