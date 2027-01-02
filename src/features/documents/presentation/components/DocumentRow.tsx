import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import type { Document } from '@/src/features/documents/domain/models/document';
import { formatDocumentMeta } from '@/src/features/documents/presentation/formatters/document-meta.formatter';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  document: Document;
  onPress: (document: Document) => void;
  iconWidth?: number;
  showChevron?: boolean;
};

/** Ligne d'un document : icône, nom, type et taille. */
export default function DocumentRow({ document, onPress, iconWidth, showChevron = true }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(document)}
      accessibilityRole="button"
      className="min-h-[68px] flex-row items-center gap-3 px-4 py-2.5 data-[active=true]:bg-card"
    >
      <PdfIcon width={iconWidth} />
      <VStack className="min-w-0 flex-1">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {document.name}
        </Text>
        <Text className="mt-[3px] text-[13px] text-muted-foreground">{formatDocumentMeta(document)}</Text>
      </VStack>
      {showChevron && <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
    </Pressable>
  );
}
