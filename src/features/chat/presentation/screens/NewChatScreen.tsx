import { useThemedStyles } from '@/src/core/theme/theme';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import { AttachDocumentSheet } from '@/src/features/documents';
import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import ChatInput from '@/src/features/chat/presentation/components/ChatInput';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import SuggestionChip from '@/src/features/chat/presentation/components/SuggestionChip';
import { Colors } from '@/src/core/theme/colors';
import { useNewChatViewModel } from '@/src/features/chat/presentation/view-models/use-new-chat.view-model';

export default function NewChatScreen() {
  useThemedStyles(styles);
  const { drawer, composer, suggestions, askSuggestion } = useNewChatViewModel();

  return (
    <SafeAreaView style={styles.container}>

      <ChatHeader onMenuPress={drawer.open} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.center}>
          <AppLogo width={62} />
          <Text style={styles.heading}>Comment puis-je vous aider ?</Text>
        </View>

        <View style={styles.chips}>
          {suggestions.map((label) => (
            <SuggestionChip
              key={label}
              label={label}
              onPress={() => askSuggestion(label)}
            />
          ))}
        </View>

        <View style={styles.bottom}>
          <ChatInput
            onSend={composer.send}
            onAttachPress={composer.picker.open}
            attachmentName={composer.attachment?.documentName ?? null}
            onRemoveAttachment={composer.removeAttachment}
          />
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  heading: {
    marginTop: 40,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  chips: { paddingHorizontal: 16, gap: 8 },
  bottom: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
  },
  disclaimer: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
