import type { Source } from '@/src/features/chat/domain/models/source';
import SourceItem from '@/src/features/chat/presentation/components/SourceItem';
import { formatSourceLocation } from '@/src/features/chat/presentation/formatters/source.formatter';
import BottomSheet from '@/src/shared/ui/BottomSheet';
import { ActionsheetScrollView } from '@/src/shared/ui/gluestack/actionsheet';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  visible: boolean;
  sources: Source[];
  onClose: () => void;
  onSelect: (source: Source) => void;
};

/** Toutes les sources d'une réponse. */
export default function SourcesSheet({ visible, sources, onClose, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} title="Sources citées" onClose={onClose}>
      <ActionsheetScrollView className="max-h-[480px]" contentContainerClassName="pb-2">
        {sources.length > 0 ? (
          sources.map((source, index) => (
            <SourceItem
              key={source.id}
              referenceNumber={index + 1}
              name={source.documentName}
              meta={formatSourceLocation(source)}
              excerpt={source.excerpt}
              onPress={() => onSelect(source)}
            />
          ))
        ) : (
          <Box className="px-5 py-7">
            <Text className="text-sm leading-[21px] text-muted-foreground">
              Aucune référence n’a été fournie pour cette réponse.
            </Text>
          </Box>
        )}
      </ActionsheetScrollView>
    </BottomSheet>
  );
}
