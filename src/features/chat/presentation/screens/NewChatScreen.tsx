import { useThemedStyles } from '@/src/core/theme/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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
import { useDocumentPicker, type SchoolResource } from '@/src/features/documents';

const SUGGESTIONS = ['Conditions de passage en ING5', 'Résumer le règlement'];

export default function NewChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [attachment, setAttachment] = useState<SchoolResource | null>(null);
  const documentPicker = useDocumentPicker();

  const openChat = (question: string) => {
    router.push({
      pathname: '/chat',
      params: {
        question,
        document: attachment?.id ?? '',
        documentName: attachment?.nom ?? '',
      },
    });
    setAttachment(null);
  };

  return (
    <SafeAreaView style={styles.container}>

      <ChatHeader onMenuPress={() => setDrawerVisible(true)} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.center}>
          <AppLogo width={62} />
          <Text style={styles.heading}>Comment puis-je vous aider ?</Text>
        </View>

        <View style={styles.chips}>
          {SUGGESTIONS.map((label) => (
            <SuggestionChip
              key={label}
              label={label}
              onPress={() => openChat(label)}
            />
          ))}
        </View>

        <View style={styles.bottom}>
          <ChatInput
            onSend={openChat}
            onAttachPress={documentPicker.open}
            attachmentName={attachment?.nom ?? null}
            onRemoveAttachment={() => setAttachment(null)}
          />
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
      </KeyboardAvoidingView>

      <DrawerMenu visible={drawerVisible} onClose={() => setDrawerVisible(false)} />

      <AttachDocumentSheet
        visible={documentPicker.visible}
        onClose={documentPicker.close}
        documents={documentPicker.documents}
        loading={documentPicker.loading}
        error={documentPicker.error}
        onSelect={(doc) => {
          setAttachment(doc);
          documentPicker.close();
        }}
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
