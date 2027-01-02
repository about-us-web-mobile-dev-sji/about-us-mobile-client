import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import ChatInput from '@/src/features/chat/presentation/components/ChatInput';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import SuggestionChip from '@/src/features/chat/presentation/components/SuggestionChip';
import { useNewChatViewModel } from '@/src/features/chat/presentation/view-models/use-new-chat.view-model';
import { AttachDocumentSheet } from '@/src/features/documents';
import AppLogo from '@/src/shared/ui/AppLogo';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function NewChatScreen() {
  const { drawer, composer, suggestions, askSuggestion } = useNewChatViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ChatHeader onMenuPress={drawer.open} />

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <VStack className="flex-1 items-center justify-center px-6">
            <AppLogo width={62} />
            <Heading className="mt-10 text-center text-[17px] font-bold text-foreground">Comment puis-je vous aider ?</Heading>
          </VStack>

          <VStack className="gap-2 px-4">
            {suggestions.map((label) => (
              <SuggestionChip key={label} label={label} onPress={() => askSuggestion(label)} />
            ))}
          </VStack>

          <Box className="px-4 pb-3 pt-6">
            <ChatInput
              onSend={composer.send}
              onAttachPress={composer.picker.open}
              attachmentName={composer.attachment?.documentName ?? null}
              onRemoveAttachment={composer.removeAttachment}
            />
            <Text className="mt-2 text-xs text-muted-foreground">About-us peut se tromper. Vérifiez les sources.</Text>
          </Box>
        </KeyboardAvoidingView>

        <DrawerMenu visible={drawer.visible} onClose={drawer.close} />

        <AttachDocumentSheet
          visible={composer.picker.visible}
          onClose={composer.picker.close}
          documents={composer.picker.documents}
          loading={composer.picker.loading}
          error={composer.picker.error}
          onSelect={composer.selectDocument}
        />
      </SafeAreaView>
    </Box>
  );
}
