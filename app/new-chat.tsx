import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import ChatHeader from '@/components/ChatHeader';
import ChatInput from '@/components/ChatInput';
import SuggestionChip from '@/components/SuggestionChip';
import { Colors } from '@/constants/colors';

// Données mockées
const SUGGESTIONS = ['Conditions de passage en ING5', 'Résumer le règlement'];

export default function NewChatScreen() {
  const router = useRouter();

  // Pas de backend : on ouvre simplement l'écran de réponse avec la question.
  const openChat = (question: string) => {
    router.push({ pathname: '/chat', params: { question } });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ChatHeader />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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
          <ChatInput onSend={openChat} />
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
  chips: { paddingHorizontal: 16, gap: 10 },
  bottom: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
  },
  disclaimer: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});