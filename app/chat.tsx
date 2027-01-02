import { useThemedStyles } from '@/services/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AnswerMessage, { type AnswerBlock } from '@/components/AnswerMessage';
import AttachDocumentSheet from '@/components/AttachDocumentSheet';
import ChatHeader from '@/components/ChatHeader';
import ChatInput from '@/components/ChatInput';
import DrawerMenu from '@/components/DrawerMenu';
import GeneratingDot from '@/components/GeneratingDot';
import MessageActions from '@/components/MessageActions';
import ReferenceSheet from '@/components/ReferenceSheet';
import SourcesPill from '@/components/SourcesPill';
import SourcesSheet, { type Source } from '@/components/SourcesSheet';
import UserMessage from '@/components/UserMessage';
import { Colors } from '@/constants/colors';

// Données mockées
const DEFAULT_QUESTION = 'Quelles sont les conditions de passage en ING5 ?';

const STREAM_WORDS =
  'Pour passer en ING5, vous devez valider les 60 crédits ECTS de l’année.'.split(' ');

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

const SOURCES: Source[] = [
  {
    id: '1',
    name: 'Règlement intérieur 2026',
    version: 'v3',
    page: 14,
    excerpt: 'Le passage est soumis à la validation des 60 crédits ECTS de l’année.',
  },
  {
    id: '2',
    name: 'Procédure d’inscription',
    version: 'v2',
    page: 8,
    excerpt: 'Les stages obligatoires et leurs rapports doivent être validés avant le jury.',
  },
  {
    id: '3',
    name: 'Calendrier des examens S1',
    version: 'v1',
    page: 2,
    excerpt: 'Les résultats sont examinés lors du jury de fin d’année de la promotion.',
  },
];

const ANSWER_TEXT = ANSWER.map((block) =>
  block.parts
    .map((part) => (typeof part === 'string' ? part : `[${part.cite}]`))
    .join(''),
).join('\n');

type Phase = 'searching' | 'streaming' | 'done' | 'stopped';

export default function ChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { question, document: documentParam } = useLocalSearchParams<{
    question?: string;
    document?: string;
  }>();

  const [phase, setPhase] = useState<Phase>('searching');
  const [wordCount, setWordCount] = useState(0);
  const [sourcesVisible, setSourcesVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [referenceLabel, setReferenceLabel] = useState<string | null>(null);
  const [attachVisible, setAttachVisible] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(documentParam || null);

  const isGenerating = phase === 'searching' || phase === 'streaming';
  const partialText = STREAM_WORDS.slice(0, wordCount).join(' ');

  // Nouvelle question : on relance la génération (simulée).
  const [lastQuestion, setLastQuestion] = useState(question);
  if (question !== lastQuestion) {
    setLastQuestion(question);
    setPhase('searching');
    setWordCount(0);
  }

  // 1. Recherche dans les documents
  useEffect(() => {
    if (phase !== 'searching') return;
    const timer = setTimeout(() => setPhase('streaming'), 1400);
    return () => clearTimeout(timer);
  }, [phase]);

  // 2. Écriture mot par mot
  useEffect(() => {
    if (phase !== 'streaming') return;
    const interval = setInterval(() => {
      setWordCount((count) => Math.min(count + 1, STREAM_WORDS.length));
    }, 160);
    return () => clearInterval(interval);
  }, [phase]);

  // 3. Fin de génération
  useEffect(() => {
    if (phase !== 'streaming' || wordCount < STREAM_WORDS.length) return;
    const timer = setTimeout(() => setPhase('done'), 700);
    return () => clearTimeout(timer);
  }, [phase, wordCount]);

  const onSelectSource = () => {
    setSourcesVisible(false);
    router.push('/document');
  };

  return (
    <SafeAreaView style={styles.container}>

      <ChatHeader
        title="Passage en ING5"
        onMenuPress={() => setDrawerVisible(true)}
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
          <UserMessage
            text={question ?? DEFAULT_QUESTION}
            attachmentName={documentParam ? documentParam : undefined}
          />

          {isGenerating && (
            <View style={styles.generating}>
              <Text style={styles.status}>Recherche dans vos documents…</Text>
              {wordCount > 0 && (
                <View style={styles.partial}>
                  <AnswerMessage
                    blocks={[{ type: 'paragraph', parts: [partialText] }]}
                  />
                </View>
              )}
              <View style={styles.dot}>
                <GeneratingDot />
              </View>
            </View>
          )}

          {phase === 'stopped' && (
            <View style={styles.answer}>
              <AnswerMessage
                blocks={[{ type: 'paragraph', parts: [partialText] }]}
              />
            </View>
          )}

          {phase === 'done' && (
            <View style={styles.answer}>
              <AnswerMessage
                blocks={ANSWER}
                onCitePress={(cite) => setReferenceLabel(cite)}
              />
              <View style={styles.sources}>
                <SourcesPill
                  count={SOURCES.length}
                  onPress={() => setSourcesVisible(true)}
                />
              </View>
              <MessageActions
                answerText={ANSWER_TEXT}
                onRegenerate={() => {
                  setPhase('searching');
                  setWordCount(0);
                }}
                onOpenSources={() => setSourcesVisible(true)}
                onSave={() =>
                  Alert.alert(
                    'Réponse enregistrée',
                    'Vous pouvez la retrouver dans vos réponses enregistrées.',
                    [
                      { text: 'Fermer', style: 'cancel' },
                      {
                        text: 'Voir',
                        onPress: () => router.push('/saved'),
                      },
                    ],
                  )
                }
              />
            </View>
          )}
        </ScrollView>

        <View style={styles.bottom}>
          <ChatInput
            isGenerating={isGenerating}
            onStop={() => setPhase('stopped')}
            onAttachPress={() => setAttachVisible(true)}
            attachmentName={attachment}
            onRemoveAttachment={() => setAttachment(null)}
            onSend={(text) => {
              router.setParams({
                question: text,
                document: attachment ?? '',
              });
              setAttachment(null);
            }}
          />
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
      </KeyboardAvoidingView>

      <SourcesSheet
        visible={sourcesVisible}
        sources={SOURCES}
        onClose={() => setSourcesVisible(false)}
        onSelect={onSelectSource}
      />

      <DrawerMenu visible={drawerVisible} onClose={() => setDrawerVisible(false)} />

      <ReferenceSheet
        visible={referenceLabel !== null}
        citeLabel={referenceLabel ?? ''}
        onClose={() => setReferenceLabel(null)}
        onOpenDocument={() => {
          setReferenceLabel(null);
          router.push('/document');
        }}
      />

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
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  generating: { marginTop: 40 },
  status: { fontSize: 14, color: Colors.textSecondary },
  partial: { marginTop: 26 },
  dot: { marginTop: 14 },
  answer: { marginTop: 32 },
  sources: { marginTop: 14, marginBottom: 4 },
  bottom: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  disclaimer: {
    marginTop: 10,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
