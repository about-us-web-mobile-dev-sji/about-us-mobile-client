import { Ionicons } from '@expo/vector-icons';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/src/core/theme/theme';
import DocumentActionsSheet from '@/src/features/documents/presentation/components/DocumentActionsSheet';
import DocumentRow from '@/src/features/documents/presentation/components/DocumentRow';
import { useDocumentsViewModel } from '@/src/features/documents/presentation/view-models/use-documents.view-model';
import { useRouter } from 'expo-router';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Input, InputField, InputSlot } from '@/src/shared/ui/gluestack/input';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';

export default function DocumentsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const vm = useDocumentsViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Documents" onBack={() => router.back()} />

        <ScrollView contentContainerClassName="pb-8" keyboardShouldPersistTaps="handled">
          <Box className="px-4 pt-2">
            <Input className="h-11 gap-2 rounded-full border border-border bg-field px-3">
              <InputSlot>
                <Ionicons name="search-outline" size={20} color={colors.text} />
              </InputSlot>
              <InputField
                value={vm.query}
                onChangeText={vm.setQuery}
                placeholder="Rechercher dans les documents"
                placeholderTextColor={colors.textSubtle}
                className="py-0 text-[15px] text-foreground"
                returnKeyType="search"
              />
            </Input>
          </Box>

          <HStack className="gap-2 px-4 pb-2 pt-4">
            {vm.filters.map((option) => {
              const selected = vm.filter === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => vm.setFilter(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  className={`h-9 justify-center rounded-full px-4 ${selected ? 'bg-primary' : 'bg-field'}`}
                >
                  <Text className={`text-sm ${selected ? 'font-medium text-primary-foreground' : 'text-foreground'}`}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>

          {vm.loading && <Spinner className="mx-4 mt-6 text-primary" />}
          {vm.error && (
            <Pressable onPress={vm.reload} className="mx-4 mt-6">
              <Text className="text-center text-destructive">{vm.error}</Text>
              <Text className="mt-2 text-center text-primary">Réessayer</Text>
            </Pressable>
          )}
          {!vm.loading && !vm.error && vm.documents.length === 0 && (
            <Text className="mx-4 mt-6 text-center text-muted-foreground">
              {vm.total === 0 ? 'Aucun document disponible.' : 'Aucun document ne correspond.'}
            </Text>
          )}

          {!vm.loading && !vm.error && vm.documents.length > 0 && (
            <Box className="mt-2 border-b border-border">
              {vm.documents.map((document, index) => (
                <Box key={document.id}>
                  {index > 0 && <Divider className="bg-border" />}
                  <DocumentRow document={document} onPress={vm.openDocument} onMorePress={vm.showActions} />
                </Box>
              ))}
            </Box>
          )}
          {!vm.loading && !vm.error && vm.total > 0 && (
            <Text className="px-4 pt-3 text-[13px] text-muted-foreground">
              {vm.total} {vm.total > 1 ? 'documents accessibles' : 'document accessible'}
            </Text>
          )}
        </ScrollView>

        <DocumentActionsSheet
          visible={vm.selected !== null}
          title={vm.selected?.name}
          onClose={vm.hideActions}
          onOpen={vm.openSelected}
          onAskAbout={vm.askAboutSelected}
          onShare={() => void vm.shareSelected()}
        />
      </SafeAreaView>
    </Box>
  );
}
