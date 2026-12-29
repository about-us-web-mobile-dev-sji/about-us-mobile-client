import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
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

import ChatHeader from '@/components/ChatHeader';
import ChatInput from '@/components/ChatInput';
import OfflineBanner from '@/components/OfflineBanner';
import UserMessage from '@/components/UserMessage';
import { Colors } from '@/constants/colors';

const PENDING_LABEL = 'Sera envoyée au retour du réseau';

// Données mockées
const INITIAL_MESSAGES = ['Et pour les étudiants boursiers ?'];

export default function OfflineChatScreen() {
  const router = useRouter();
  const [messages, setMessages] = useState<string[]>(INITIAL_MESSAGES);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ChatHeader
        title="Tarifs de la cantine"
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
            onSend={(text) => setMessages((prev) => [...prev, text])}
          />
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
      </KeyboardAvoidingView>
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