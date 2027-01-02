import type { Document } from '@/src/features/documents/domain/models/document';
import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import BottomSheet from '@/src/shared/ui/BottomSheet';
import { ActionsheetScrollView } from '@/src/shared/ui/gluestack/actionsheet';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  visible: boolean;
  onClose: () => void;
  documents: Document[];
  loading: boolean;
  error: string | null;
  onSelect: (document: Document) => void;
};

/** Choix d'un document de la médiathèque à joindre à une question. */
export default function AttachDocumentSheet({ visible, onClose, documents, loading, error, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} title="Joindre un document" onClose={onClose}>
      <ActionsheetScrollView className="max-h-[360px]" contentContainerClassName="pb-2">
        {loading && (
          <HStack className="items-center justify-center gap-3 py-[18px]">
            <Spinner className="text-primary" />
            <Text className="text-sm text-muted-foreground">Chargement des documents…</Text>
          </HStack>
        )}
        {error && <Text className="px-4 py-[18px] text-sm text-muted-foreground">{error}</Text>}
        {!loading && !error && documents.length === 0 && (
          <Text className="px-4 py-[18px] text-sm text-muted-foreground">Aucun document disponible.</Text>
        )}
        {!loading &&
          !error &&
          documents.map((document) => (
            <Box key={document.id}>
              <DocumentRow document={document} onPress={onSelect} iconWidth={28} showChevron={false} />
              <Divider className="bg-border" />
            </Box>
          ))}
      </ActionsheetScrollView>
    </BottomSheet>
  );
}
