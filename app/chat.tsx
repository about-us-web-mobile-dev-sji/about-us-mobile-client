import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AnswerMessage, { type AnswerBlock } from '@/components/AnswerMessage';
import ChatHeader from '@/components/ChatHeader';
import ChatInput from '@/components/ChatInput';
import MessageActions from '@/components/MessageActions';
import SourcesPill from '@/components/SourcesPill';
import UserMessage from '@/components/UserMessage';
import { Colors } from '@/constants/colors';

// Données mockées
const DEFAULT_QUESTION = 'Quelles sont les conditions de passage en ING5 ?';

const ANSWER: AnswerBlock[] = [
  { type: 'paragraph', parts: ['Pour passer en ING5, vous devez :'] },
  {
    type: 'item',
    number: 1,
    parts: ['Valider les 60 crédits ECTS de l’année et les UE requises. ', { cite: 'Règlement' }],
  },
  {
    type: 'item',
    number: 2,
    parts: [
      'Avoir effectué les stages obligatoires et remis les rapports. ',
      { cite: 'Règlement +2' },
    ],
  },
  {
    type: 'paragraph',
    parts: [
      'La décision finale appartient au jury de fin d’année. Vérifiez aussi les échéances de votre promotion. ',
      { cite: 'Calendrier' },
    ],
  },
];

export default function ChatScreen() {
  const router = useRouter();
  const { question } = useLocalSearchParams<{ question?: string }>();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ChatHeader
        title="Passage en ING5"
        onNewChatPress={() => router.replace('/new-chat')}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <UserMessage text={question ?? DEFAULT_QUESTION} />

          <View style={styles.answer}>
            <AnswerMessage blocks={ANSWER} />
            <View style={styles.sources}>
              <SourcesPill count={3} />
            </View>
            <MessageActions />
          </View>
        </ScrollView>

        <View style={styles.bottom}>
          <ChatInput onSend={(text) => router.setParams({ question: text })} />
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
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  answer: { marginTop: 32 },
  sources: { marginTop: 14, marginBottom: 4 },
  bottom: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  disclaimer: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});