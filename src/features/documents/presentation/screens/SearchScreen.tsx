import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/src/core/theme/theme';
import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import { useDocumentSearchViewModel } from '@/src/features/documents/presentation/view-models/use-document-search.view-model';
import IconButton from '@/src/shared/ui/IconButton';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Input, InputField, InputSlot } from '@/src/shared/ui/gluestack/input';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const search = useDocumentSearchViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Recherche" onBack={() => router.back()} />

        <Box className="px-4 pb-2 pt-1">
          <Input className="h-12 gap-2 rounded-3xl border border-border bg-field px-4">
            <InputSlot>
              <Ionicons name="search-outline" size={20} color={colors.textMuted} />
            </InputSlot>
            <InputField
              value={search.query}
              onChangeText={search.setQuery}
              placeholder="Rechercher dans les documents"
              placeholderTextColor={colors.textMuted}
              className="py-0 text-[15px] text-foreground"
              autoFocus
              returnKeyType="search"
            />
            {search.query.length > 0 && (
              <InputSlot>
                <IconButton onPress={search.clear} className="-mx-[13px]" accessibilityRole="button" accessibilityLabel="Effacer la recherche">
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </IconButton>
              </InputSlot>
            )}
          </Input>
        </Box>

        <ScrollView contentContainerClassName="pb-8" keyboardShouldPersistTaps="handled">
          <Text className="px-4 pb-2 pt-5 text-[13px] text-muted-foreground">{search.title}</Text>

          {search.loading && <Spinner className="mx-4 mt-6 text-primary" />}
          {!search.loading && search.error && (
            <Pressable onPress={search.retry} className="mx-4 mt-6">
              <Text className="text-center text-destructive">{search.error}</Text>
              <Text className="mt-2 text-center text-primary">Réessayer</Text>
            </Pressable>
          )}
          {!search.loading && !search.error && search.documents.length === 0 && (
            <Text className="mx-6 mt-7 text-center text-sm leading-[21px] text-muted-foreground">{search.emptyMessage}</Text>
          )}
          {!search.loading &&
            !search.error &&
            search.documents.map((document) => (
              <DocumentRow key={document.id} document={document} onPress={search.openDocument} iconWidth={28} />
            ))}

          <Text className="mx-4 mt-8 border-t border-border pt-4 text-xs leading-[18px] text-muted-foreground">
            La recherche dans l’historique des conversations n’est pas encore disponible.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </Box>
  );
}
