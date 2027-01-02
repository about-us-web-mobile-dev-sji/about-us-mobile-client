import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import { useDocumentsViewModel } from '@/src/features/documents/presentation/view-models/use-documents.view-model';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';

export default function DocumentsScreen() {
  const router = useRouter();
  const { documents, loading, error, reload, openDocument } = useDocumentsViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Documents" onBack={() => router.back()} />

        <ScrollView contentContainerClassName="pb-8">
          <Text className="mx-4 mt-2 text-[13px] text-muted-foreground">Documents de votre école</Text>

          {loading && <Spinner className="mx-4 mt-6 text-primary" />}
          {error && (
            <Pressable onPress={reload} className="mx-4 mt-6">
              <Text className="text-center text-destructive">{error}</Text>
              <Text className="mt-2 text-center text-primary">Réessayer</Text>
            </Pressable>
          )}
          {!loading && !error && documents.length === 0 && (
            <Text className="mx-4 mt-6 text-center text-muted-foreground">Aucun document disponible.</Text>
          )}

          {!loading && !error && documents.length > 0 && (
            <Box className="mt-4 border-y border-border">
              {documents.map((document, index) => (
                <Box key={document.id}>
                  <DocumentRow document={document} onPress={openDocument} />
                  {index < documents.length - 1 && <Divider className="bg-border" />}
                </Box>
              ))}
            </Box>
          )}
        </ScrollView>
      </SafeAreaView>
    </Box>
  );
}
