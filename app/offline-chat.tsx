import { useThemedStyles } from '@/services/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AttachDocumentSheet from '@/components/AttachDocumentSheet';
import ChatHeader from '@/components/ChatHeader';
import ChatInput from '@/components/ChatInput';
import DrawerMenu from '@/components/DrawerMenu';
import OfflineBanner from '@/components/OfflineBanner';
import UserMessage from '@/components/UserMessage';
import { Colors } from '@/constants/colors';

const PENDING_LABEL = 'Sera envoyée au retour du réseau';

// Données mockées
const INITIAL_MESSAGES = ['Et pour les étudiants boursiers ?'];

export default function OfflineChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [messages, setMessages] = useState<string[]>(INITIAL_MESSAGES);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [attachVisible, setAttachVisible] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.container}>

      <ChatHeader
        title="Tarifs de la cantine"
        onMenuPress={() => setDrawerVisible(true)}
        onNewChatPress={() => router.replace('/new-chat')}
      />
      <OfflineBanner message="Hors ligne · documents téléchargés disponibles" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((text, i) => (
            <View key={i} style={styles.message}>
              <UserMessage text={text} pendingLabel={PENDING_LABEL} />
            </View>
          ))}
        </ScrollView>

        <View style={styles.bottom}>
          <ChatInput
            placeholder="Question hors ligne"
            onSend={(text) => {
              setMessages((prev) => [...prev, text]);
              setAttachment(null);
            }}
            onAttachPress={() => setAttachVisible(true)}
            attachmentName={attachment}
            onRemoveAttachment={() => setAttachment(null)}
          />
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
      </KeyboardAvoidingView>

      <DrawerMenu visible={drawerVisible} onClose={() => setDrawerVisible(false)} />

      <AttachDocumentSheet
        visible={attachVisible}
        onClose={() => setAttachVisible(false)}
        onSelect={(doc) => {
          setAttachment(doc.name);
          setAttachVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 64, paddingBottom: 24 },
  message: { marginBottom: 16 },
  bottom: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  disclaimer: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});