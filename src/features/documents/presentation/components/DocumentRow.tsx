import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import type { Document } from '@/src/features/documents/domain/models/document';
import { formatDocumentMeta } from '@/src/features/documents/presentation/formatters/document-meta.formatter';
import { documentKind } from '@/src/features/documents/domain/models/document';
import FileIcon from '@/src/shared/ui/FileIcon';
import IconButton from '@/src/shared/ui/IconButton';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  document: Document;
  onPress: (document: Document) => void;
  iconWidth?: number;
  showChevron?: boolean;
  /** Bouton « … » qui ouvre les actions du document. */
  onMorePress?: (document: Document) => void;
};

/** Ligne d'un document : icône, nom, type et taille. */
export default function DocumentRow({ document, onPress, iconWidth, showChevron = true, onMorePress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(document)}
      accessibilityRole="button"
      className="min-h-[68px] flex-row items-center gap-3 px-4 py-2.5 data-[active=true]:bg-card"
    >
      <FileIcon kind={documentKind(document)} width={iconWidth} />
      <VStack className="min-w-0 flex-1">
        <Text className="text-base font-medium text-foreground" numberOfLines={1}>
          {document.name}
        </Text>
        <Text className="mt-[3px] text-[13px] text-muted-foreground">{formatDocumentMeta(document)}</Text>
      </VStack>
      {onMorePress ? (
        <IconButton onPress={() => onMorePress(document)} className="-mr-2.5" accessibilityRole="button" accessibilityLabel={`Actions pour ${document.name}`}>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
        </IconButton>
      ) : showChevron ? (
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
}
