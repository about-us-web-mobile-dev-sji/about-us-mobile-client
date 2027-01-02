import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import IconButton from '@/src/shared/ui/IconButton';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';

type Props = {
  title: string;
  onBack: () => void;
  backAccessibilityLabel?: string;
};

/** En-tête d'écran : retour à gauche, titre centré. */
export default function ScreenHeader({ title, onBack, backAccessibilityLabel = 'Retour' }: Props) {
  const { colors } = useTheme();
  return (
    <Box className="h-14 items-center justify-center bg-background px-14">
      <IconButton
        onPress={onBack}
        className="absolute left-1.5"
        accessibilityRole="button"
        accessibilityLabel={backAccessibilityLabel}
      >
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </IconButton>
      <Heading className="text-[17px] font-bold text-foreground" numberOfLines={1}>
        {title}
      </Heading>
    </Box>
  );
}
