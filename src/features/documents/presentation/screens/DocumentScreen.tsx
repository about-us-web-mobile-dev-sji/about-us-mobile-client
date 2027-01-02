import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentActionsSheet from '@/src/features/documents/presentation/components/DocumentActionsSheet';
import DocumentHeader from '@/src/features/documents/presentation/components/DocumentHeader';
import DocumentToolbar from '@/src/features/documents/presentation/components/DocumentToolbar';
import { useDocumentViewerViewModel } from '@/src/features/documents/presentation/view-models/use-document-viewer.view-model';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function DocumentScreen() {
  const viewer = useDocumentViewerViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView edges={['top']}>
        <DocumentHeader
          title={viewer.title}
          subtitle={viewer.fromLibrary ? 'Médiathèque' : '14 / 32'}
          onBack={viewer.back}
          onSearch={viewer.search}
        />
        <DocumentToolbar
          label={viewer.fromLibrary ? 'Document de la médiathèque' : 'Aucun document'}
          onEditPress={viewer.showActions}
          onDownloadPress={viewer.download}
          onMorePress={viewer.showActions}
        />
      </SafeAreaView>

      <VStack className="mx-3 mt-4 flex-1 items-center justify-center gap-5 px-6">
        {viewer.fromLibrary ? (
          viewer.documentUrl ? (
            <>
              <Text className="text-center text-[15px] leading-[22px] text-muted-foreground">
                Le document est stocké dans la médiathèque de votre école.
              </Text>
              <Button className="h-auto rounded-xl px-[22px] py-[13px]" onPress={viewer.open}>
                <ButtonText className="text-[15px] font-semibold text-primary-foreground">Ouvrir le document</ButtonText>
              </Button>
            </>
          ) : viewer.error ? (
            <Text className="text-center text-destructive">{viewer.error}</Text>
          ) : (
            <Spinner className="text-primary" />
          )
        ) : (
          <>
            <Text className="text-center text-destructive">
              Aucun document sélectionné. Choisissez un document dans la médiathèque.
            </Text>
            <Button className="h-auto rounded-xl px-[22px] py-[13px]" onPress={viewer.browse}>
              <ButtonText className="text-[15px] font-semibold text-primary-foreground">Parcourir les documents</ButtonText>
            </Button>
          </>
        )}
      </VStack>

      <DocumentActionsSheet
        visible={viewer.actionsVisible}
        onClose={viewer.hideActions}
        onShare={viewer.share}
        onAskAbout={viewer.askAbout}
      />
    </Box>
  );
}
