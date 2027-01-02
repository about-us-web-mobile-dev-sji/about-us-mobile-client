import type { Source } from '@/src/features/chat/domain/models/source';
import { formatSourceLocation } from '@/src/features/chat/presentation/formatters/source.formatter';
import BottomSheet from '@/src/shared/ui/BottomSheet';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  visible: boolean;
  source: Source | null;
  referenceNumber: number | null;
  onClose: () => void;
  onOpenDocument: () => void;
};

/** Une source citée dans le texte (« [2] ») : document, extrait, ouverture. */
export default function ReferenceSheet({ visible, source, referenceNumber, onClose, onOpenDocument }: Props) {
  return (
    <BottomSheet visible={visible} title={`Référence ${referenceNumber ?? ''}`.trim()} onClose={onClose}>
      <VStack className="px-4 pb-3 pt-1">
        <HStack className="items-center">
          <PdfIcon width={32} />
          <VStack className="ml-3 min-w-0 flex-1">
            <Text className="text-[17px] font-semibold text-foreground" numberOfLines={2}>
              {source?.documentName ?? 'Source de la réponse'}
            </Text>
            <Text className="mt-1 text-[13px] text-muted-foreground">
              {source ? formatSourceLocation(source) : 'Référence citée'}
            </Text>
          </VStack>
        </HStack>

        <Box className="mt-4 rounded-xl border-l-[3px] border-primary bg-card p-4">
          <Text className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Extrait utilisé par l’assistant
          </Text>
          <Text className="text-[15px] leading-[22px] text-foreground">
            {source?.excerpt || 'Aucun extrait détaillé n’a été fourni par le service.'}
          </Text>
        </Box>

        {source?.documentId ? (
          <Button className="mt-5 h-12 rounded-xl" onPress={onOpenDocument}>
            <ButtonText className="text-base font-semibold text-primary-foreground">Ouvrir le document</ButtonText>
          </Button>
        ) : null}
      </VStack>
    </BottomSheet>
  );
}
