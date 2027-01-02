import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import IconButton from '@/src/shared/ui/IconButton';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  label: string;
  onEditPress?: () => void;
  onDownloadPress?: () => void;
  onMorePress?: () => void;
};

/** Barre d'outils de la fiche document. */
export default function DocumentToolbar({ label, onEditPress, onDownloadPress, onMorePress }: Props) {
  const { colors } = useTheme();
  return (
    <HStack className="h-12 items-center bg-background px-4">
      <Ionicons name="document-text-outline" size={22} color={colors.text} />
      <Text className="ml-3 min-w-0 flex-1 text-sm text-muted-foreground" numberOfLines={1} ellipsizeMode="tail">
        {label}
      </Text>
      <HStack className="items-center justify-end gap-6">
        <IconButton onPress={onEditPress} disabled={!onEditPress} className="-ml-3 -mr-2.5" accessibilityRole="button" accessibilityLabel="Modifier">
          <Ionicons name="create-outline" size={22} color={colors.text} />
        </IconButton>
        <IconButton onPress={onDownloadPress} disabled={!onDownloadPress} className="-ml-3 -mr-2.5" accessibilityRole="button" accessibilityLabel="Télécharger">
          <Ionicons name="download-outline" size={22} color={colors.text} />
        </IconButton>
        <IconButton onPress={onMorePress} disabled={!onMorePress} className="-ml-3 -mr-2.5" accessibilityRole="button" accessibilityLabel="Plus d’options">
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
        </IconButton>
      </HStack>
    </HStack>
  );
}
