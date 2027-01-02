import { useThemedStyles } from '@/src/core/theme/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AnswerMessage from '@/src/features/chat/presentation/components/AnswerMessage';
import { AttachDocumentSheet } from '@/src/features/documents';
import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import ChatInput from '@/src/features/chat/presentation/components/ChatInput';
import ContextMenu, { type ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import Pressable from '@/src/shared/ui/InteractivePressable';
import MessageActions from '@/src/features/chat/presentation/components/MessageActions';
import ReferenceSheet from '@/src/features/chat/presentation/components/ReferenceSheet';
import RenameDialog from '@/src/shared/ui/RenameDialog';
import SourcesPill from '@/src/features/chat/presentation/components/SourcesPill';
import SourcesSheet, { type Source } from '@/src/features/chat/presentation/components/SourcesSheet';
import UserMessage from '@/src/features/chat/presentation/components/UserMessage';
import { Colors } from '@/src/core/theme/colors';
import {
  deleteChatConversation,
  getChatConversation,
  listChatConversations,
  renameChatConversation,
  sendChat,
  setChatConversationPinned,
  type ChatTurn,
  type SavedChatMessage,
} from '@/src/features/chat/infrastructure/chat.api';
import { formatAnswer } from '@/src/features/chat/application/format-answer';
import { listSchoolResources, type SchoolResource } from '@/src/features/documents';

type TurnPhase = 'searching' | 'done' | 'stopped' | 'error';

type ConversationLoadError = {
  conversationId: string;
  message: string;
};

type ConversationTurn = {
  id: string;
  userMessageId?: string;
  modelMessageId?: string;
  replaceFromMessageId?: string;
  question: string;
  questionCreatedAt: string;
  answer: string;
  answerCreatedAt?: string;
  sources: Source[];
  phase: TurnPhase;
  resourceId?: string;
  resourceName?: string;
  error?: string;
};

function createTurn(
  question: string,
  resourceId?: string,
  resourceName?: string,
): ConversationTurn {
  const now = new Date().toISOString();
  return {
    id: `${Date.now()}-${Math.random()}`,
    question,
    questionCreatedAt: now,
    answer: '',
    sources: [],
    phase: 'searching',
    resourceId,
    resourceName,
  };
}

function formatMessageDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const day = date.getDate();
  const month = date.toLocaleString('fr-FR', { month: 'short' }).replace('.', '');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

function restoreTurns(messages: SavedChatMessage[]): ConversationTurn[] {
  const turns: ConversationTurn[] = [];
  for (const message of messages) {
    if (message.role === 'user') {
      turns.push({
        id: message.id,
        userMessageId: message.id,
        question: message.content,
        questionCreatedAt: message.createdAt,
        answer: '',
        sources: [],
        phase: 'done',
        resourceId: message.resourceId,
        resourceName: message.resourceName,
      });
      continue;
    }

    const turn = turns[turns.length - 1];
    if (!turn) continue;
    turn.modelMessageId = message.id;
    turn.answer = message.content;
    turn.answerCreatedAt = message.createdAt;
    turn.sources = (message.sources ?? []).map((reference) => ({
      id: `${reference.resourceId}-${reference.version}-${reference.page}`,
      resourceId: reference.resourceId,
      name: reference.nom ?? 'Document',
      version: `v${reference.version}`,
      page: reference.page,
      excerpt: reference.text,
    }));
  }
  return turns;
}

export default function ChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const {
    question,
    document: documentParam,
    documentName,
    conversationId: conversationIdParam,
  } = useLocalSearchParams<{
    question?: string;
    document?: string;
    documentName?: string;
    conversationId?: string;
  }>();
  const initialQuestion = typeof question === 'string' ? question.trim() : '';
  const initialDocumentId = typeof documentParam === 'string' ? documentParam : undefined;
  const initialDocumentName = typeof documentName === 'string' ? documentName : undefined;
  const initialConversationId =
    typeof conversationIdParam === 'string' ? conversationIdParam : undefined;
  const [turns, setTurns] = useState<ConversationTurn[]>(() =>
    initialQuestion && !initialConversationId
      ? [createTurn(initialQuestion, initialDocumentId, initialDocumentName)]
      : [],
  );
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [conversationTitle, setConversationTitle] = useState('');
  const [loadedConversationId, setLoadedConversationId] = useState<string>();
  const [historyError, setHistoryError] = useState<ConversationLoadError | null>(null);
  const [historyLoadAttempt, setHistoryLoadAttempt] = useState(0);
  const [titleEditorVisible, setTitleEditorVisible] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [headerMenuAnchor, setHeaderMenuAnchor] = useState<ContextMenuAnchor | null>(null);
  const [sourcesTurnId, setSourcesTurnId] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [referenceSource, setReferenceSource] = useState<Source | null>(null);
  const [referenceNumber, setReferenceNumber] = useState<number | null>(null);
  const [attachVisible, setAttachVisible] = useState(false);
  const [attachment, setAttachment] = useState<SchoolResource | null>(null);
  const [documents, setDocuments] = useState<SchoolResource[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [documentsError, setDocumentsError] = useState<string | null>(null);
  const [messageMenu, setMessageMenu] = useState<{
    turnId: string;
    role: 'user' | 'model';
    text: string;
    createdAt?: string;
    anchor: ContextMenuAnchor;
  } | null>(null);
  const [editingTurnId, setEditingTurnId] = useState<string | null>(null);
  const turnOffsets = useRef(new Map<string, number>());
  const editingRef = useRef<string | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const requestController = useRef<AbortController | null>(null);
  const titleWasEdited = useRef(false);
  const titleHasBeenGenerated = useRef(false);
  const activeConversationId = initialConversationId ?? conversationId;
  const currentHistoryError =
    historyError && historyError.conversationId === initialConversationId
      ? historyError.message
      : null;
  const historyLoading = Boolean(
    initialConversationId &&
      loadedConversationId !== initialConversationId &&
      !currentHistoryError,
  );
  const activeTurn = turns[turns.length - 1];
  const selectedSources =
    turns.find((turn) => turn.id === sourcesTurnId)?.sources ?? [];

  useEffect(() => {
    if (!initialConversationId) return;
    let active = true;

    getChatConversation(initialConversationId)
      .then((conversation) => {
        if (!active) return;
        titleWasEdited.current = false;
        titleHasBeenGenerated.current = true;
        setConversationTitle(conversation.title);
        setPinned(Boolean(conversation.pinnedAt));
        setTurns(restoreTurns(conversation.messages));
        setLoadedConversationId(initialConversationId);
      })
      .catch((cause: unknown) => {
        if (active) {
          setHistoryError({
            conversationId: initialConversationId,
            message:
              cause instanceof Error
                ? cause.message
                : 'Impossible de charger cette conversation.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [historyLoadAttempt, initialConversationId]);

  useEffect(() => {
    if (
      !activeTurn ||
      activeTurn.phase !== 'searching' ||
      historyLoading ||
      currentHistoryError
    ) {
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;
    const messages: ChatTurn[] = activeConversationId
      ? [{ role: 'user', content: activeTurn.question }]
      : turns
          .slice(0, -1)
          .slice(-9)
          .flatMap((turn) =>
            turn.answer
              ? [
                  { role: 'user' as const, content: turn.question },
                  { role: 'model' as const, content: turn.answer },
                ]
              : [{ role: 'user' as const, content: turn.question }],
          )
          .concat({ role: 'user', content: activeTurn.question });

    sendChat(messages, {
      conversationId: activeConversationId,
      resourceId: activeTurn.resourceId,
      resourceName: activeTurn.resourceName,
      replaceFromMessageId: activeTurn.replaceFromMessageId,
      signal: controller.signal,
      generateTitle:
        turns.length === 1 &&
        !titleWasEdited.current &&
        !titleHasBeenGenerated.current,
    })
      .then((response) => {
      setConversationId(response.conversationId);
        if (response.title && !titleWasEdited.current) {
          titleHasBeenGenerated.current = true;
          setConversationTitle(response.title);
        }
        setTurns((current) =>
          current.map((turn) =>
            turn.id === activeTurn.id
              ? {
                  ...turn,
                  userMessageId: response.userMessageId,
                  modelMessageId: response.modelMessageId,
                  replaceFromMessageId: undefined,
                  answer: response.message.content,
                  answerCreatedAt: new Date().toISOString(),
                  sources: (response.references ?? []).map((reference) => ({
                    id: `${reference.resourceId}-${reference.version}-${reference.page}`,
                    resourceId: reference.resourceId,
                    name: reference.nom ?? 'Document',
                    version: `v${reference.version}`,
                    page: reference.page,
                    excerpt: reference.text,
                  })),
                  phase: 'done',
                }
              : turn,
          ),
        );
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setTurns((current) =>
          current.map((turn) =>
            turn.id === activeTurn.id
              ? {
                  ...turn,
                  error:
                    cause instanceof Error
                      ? cause.message
                      : 'La réponse n’a pas pu être chargée.',
                  phase: 'error',
                }
              : turn,
          ),
        );
      });

    return () => {
      controller.abort();
      if (requestController.current === controller) requestController.current = null;
    };
  }, [
    activeTurn,
    activeConversationId,
    currentHistoryError,
    historyLoading,
    initialConversationId,
    turns,
  ]);

  useEffect(() => {
    if (!attachVisible) return;
    let active = true;
    listSchoolResources()
      .then((resources) => {
        if (active) setDocuments(resources);
      })
      .catch((cause: unknown) => {
        if (active) {
          setDocumentsError(
            cause instanceof Error ? cause.message : 'Impossible de charger les documents.',
          );
        }
      })
      .finally(() => {
        if (active) setDocumentsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attachVisible]);

  const scrollToBottom = () => {
    // Pendant une modification, on reste sur le message édité.
    if (editingRef.current) return;
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  };

  useEffect(scrollToBottom, [turns]);

  const scrollToEditedTurn = () => {
    const id = editingRef.current;
    if (!id) return;
    const y = turnOffsets.current.get(id);
    if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: true });
  };

  useEffect(() => {
    editingRef.current = editingTurnId;
    if (!editingTurnId) return;
    const timer = setTimeout(scrollToEditedTurn, 300);
    const subscription = Keyboard.addListener('keyboardDidShow', scrollToEditedTurn);
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [editingTurnId]);

  const openSources = (turnId: string) => {
    setSourcesTurnId(turnId);
  };

  const retryTurn = (turnId: string) => {
    setTurns((current) =>
      current.map((turn) =>
        turn.id === turnId
          ? { ...turn, phase: 'searching', error: undefined }
          : turn,
      ),
    );
  };

  const regenerateTurn = (turnId: string) => {
    requestController.current?.abort();
    setTurns((current) => {
      const index = current.findIndex((turn) => turn.id === turnId);
      if (index === -1) return current;
      const base = current[index];
      if (!base.userMessageId) return current; // cannot safely replace without a persisted id
      const next = current.slice(0, index);
      next.push({
        ...base,
        replaceFromMessageId: base.userMessageId,
        answer: '',
        answerCreatedAt: undefined,
        sources: [],
        phase: 'searching',
        error: undefined,
      });
      return next;
    });
  };

  const canEditTurn = (turn: ConversationTurn) =>
    turn.phase !== 'searching' &&
    (Boolean(turn.userMessageId) || (turn.phase === 'error' && turn.id === activeTurn?.id));

  const submitEdit = (turnId: string, text: string) => {
    requestController.current?.abort();
    editingRef.current = null;
    setEditingTurnId(null);
    setTurns((current) => {
      const index = current.findIndex((turn) => turn.id === turnId);
      if (index === -1) return current;
      const base = current[index];
      return [
        ...current.slice(0, index),
        {
          ...base,
          question: text,
          questionCreatedAt: new Date().toISOString(),
          replaceFromMessageId: base.userMessageId,
          answer: '',
          answerCreatedAt: undefined,
          sources: [],
          phase: 'searching' as const,
          error: undefined,
        },
      ];
    });
  };

  const openHeaderMenu = (anchor: ContextMenuAnchor) => {
    Keyboard.dismiss();
    setHeaderMenuAnchor(anchor);
    // La conversation a pu être épinglée ou renommée depuis la sidebar.
    void listChatConversations()
      .then((items) => {
        const current = items.find((item) => item.id === activeConversationId);
        if (!current) return;
        setPinned(Boolean(current.pinnedAt));
        setConversationTitle(current.title);
      })
      .catch(() => {});
  };

  const showError = (title: string, cause: unknown) => {
    Alert.alert(title, cause instanceof Error ? cause.message : 'Veuillez réessayer.');
  };

  const togglePin = () => {
    if (!activeConversationId) return;
    void setChatConversationPinned(activeConversationId, !pinned)
      .then((conversation) => setPinned(Boolean(conversation.pinnedAt)))
      .catch((cause: unknown) => showError('Épinglage impossible', cause));
  };

  const shareConversation = () => {
    const body = turns
      .map((turn) =>
        [`Moi : ${turn.question}`, turn.answer && `About-us : ${turn.answer}`]
          .filter(Boolean)
          .join('\n\n'),
      )
      .join('\n\n');
    void Share.share({
      message: `${conversationTitle || 'Conversation About-us'}\n\n${body}`,
    }).catch((cause: unknown) => showError('Partage impossible', cause));
  };

  const confirmDelete = () => {
    if (!activeConversationId) return;
    Alert.alert('Supprimer la conversation ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void deleteChatConversation(activeConversationId)
            .then(() => {
              requestController.current?.abort();
              router.replace('/new-chat');
            })
            .catch((cause: unknown) => showError('Suppression impossible', cause));
        },
      },
    ]);
  };

  const openMessageMenu = async (
    turnId: string,
    role: 'user' | 'model',
    text: string,
    createdAt: string | undefined,
    anchor: ContextMenuAnchor,
  ) => {
    const turn = turns.find((t) => t.id === turnId);
    if (turn?.phase === 'searching') return;
    if (Platform.OS !== 'web') {
      try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    }
    setMessageMenu({ turnId, role, text, createdAt, anchor });
  };

  const onSelectSource = (source: Source) => {
    setSourcesTurnId(null);
    if (source.resourceId) {
      router.push({
        pathname: '/document',
        params: { resourceId: source.resourceId, title: source.name },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <ChatHeader
        title={
          historyLoading || turns.length === 0
            ? 'About-us'
            : conversationTitle || 'Nouvelle conversation'
        }
        onMenuPress={() => setDrawerVisible(true)}
        onNewChatPress={() => router.replace('/new-chat')}
        onMorePress={
          activeConversationId && !historyLoading && !currentHistoryError
            ? openHeaderMenu
            : undefined
        }
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollToBottom}
        >
          {historyLoading && (
            <View style={styles.generating}>
              <ActivityIndicator color={Colors.primary} />
              <Text style={styles.status}>Chargement de la conversation…</Text>
            </View>
          )}
          {currentHistoryError && (
            <View style={styles.error}>
              <Text style={styles.errorText}>{currentHistoryError}</Text>
              <Pressable
                onPress={() => {
                  setHistoryError(null);
                  setLoadedConversationId(undefined);
                  setHistoryLoadAttempt((current) => current + 1);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.retry}>Réessayer</Text>
              </Pressable>
            </View>
          )}
          {!historyLoading &&
            !currentHistoryError &&
            turns.map((turn) => {
              const blocks = formatAnswer(turn.answer, turn.sources.length);

              return (
                <View
                  key={turn.id}
                  style={styles.turn}
                  onLayout={(event) => turnOffsets.current.set(turn.id, event.nativeEvent.layout.y)}
                >
                  <UserMessage
                    text={turn.question}
                    attachmentName={turn.resourceName}
                    highlighted={messageMenu?.turnId === turn.id && messageMenu.role === 'user'}
                    editing={editingTurnId === turn.id}
                    onCancelEdit={() => setEditingTurnId(null)}
                    onSubmitEdit={(text) => submitEdit(turn.id, text)}
                    onLongPress={(anchor) =>
                      void openMessageMenu(turn.id, 'user', turn.question, turn.questionCreatedAt, anchor)
                    }
                  />

                  {turn.phase === 'searching' && (
                    <View style={styles.generating}>
                      <ActivityIndicator color={Colors.primary} />
                      <Text style={styles.status}>Recherche dans vos documents…</Text>
                    </View>
                  )}

                  {turn.phase === 'error' && (
                    <View style={styles.error}>
                      <Text style={styles.errorText}>{turn.error}</Text>
                      <Pressable
                        onPress={() => retryTurn(turn.id)}
                        accessibilityRole="button"
                      >
                        <Text style={styles.retry}>Réessayer</Text>
                      </Pressable>
                    </View>
                  )}

                  {turn.phase === 'stopped' && !turn.answer && (
                    <Text style={styles.status}>Réponse interrompue.</Text>
                  )}

                  {turn.phase === 'done' && (
                    <View style={styles.answer}>
                      {turn.answer ? (
                        <AnswerMessage
                          blocks={blocks}
                          highlighted={messageMenu?.turnId === turn.id && messageMenu.role === 'model'}
                          onLongPress={(anchor) =>
                            void openMessageMenu(turn.id, 'model', turn.answer, turn.answerCreatedAt, anchor)
                          }
                          onCitePress={(cite) => {
                            const source = turn.sources[cite - 1];
                            if (source) {
                              setReferenceNumber(cite);
                              setReferenceSource(source);
                            }
                          }}
                        />
                      ) : (
                        <Text style={styles.status}>
                          Le service n’a pas renvoyé de réponse.
                        </Text>
                      )}
                      {turn.sources.length > 0 && (
                        <View style={styles.sources}>
                          <SourcesPill
                            count={turn.sources.length}
                            onPress={() => openSources(turn.id)}
                          />
                        </View>
                      )}
                      <MessageActions
                        answerText={turn.answer}
                        onRegenerate={() => regenerateTurn(turn.id)}
                        onOpenSources={() => openSources(turn.id)}
                      />
                    </View>
                  )}
                </View>
              );
            })}
        </ScrollView>

        <View style={[styles.bottom, editingTurnId !== null && styles.hidden]}>
          {!historyLoading && !currentHistoryError && (
            <ChatInput
              isGenerating={activeTurn?.phase === 'searching'}
              onStop={() => {
                requestController.current?.abort();
                if (activeTurn) {
                  setTurns((current) =>
                    current.map((turn) =>
                      turn.id === activeTurn.id ? { ...turn, phase: 'stopped' } : turn,
                    ),
                  );
                }
              }}
              onAttachPress={() => {
                setDocumentsLoading(true);
                setDocumentsError(null);
                setAttachVisible(true);
              }}
              attachmentName={attachment?.nom ?? null}
              onRemoveAttachment={() => setAttachment(null)}
              onSend={(text) => {
                setTurns((current) => [
                  ...current,
                  createTurn(text, attachment?.id, attachment?.nom),
                ]);
                setAttachment(null);
              }}
            />
          )}
          <Text style={styles.disclaimer}>
            About-us peut se tromper. Vérifiez les sources.
          </Text>
        </View>
      </KeyboardAvoidingView>

      <SourcesSheet
        visible={sourcesTurnId !== null}
        sources={selectedSources}
        onClose={() => setSourcesTurnId(null)}
        onSelect={onSelectSource}
      />

      <DrawerMenu
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        activeConversationId={activeConversationId}
      />

      <ContextMenu
        visible={messageMenu !== null}
        anchor={messageMenu?.anchor ?? null}
        header={formatMessageDate(messageMenu?.createdAt)}
        items={
          messageMenu
            ? [
                {
                  label: 'Copier',
                  icon: 'copy-outline',
                  onPress: () => {
                    void Clipboard.setStringAsync(messageMenu.text);
                  },
                },
                ...(messageMenu.role === 'user' &&
                turns.some((turn) => turn.id === messageMenu.turnId && canEditTurn(turn))
                  ? [
                      {
                        label: 'Modifier',
                        icon: 'pencil-outline' as const,
                        onPress: () => setEditingTurnId(messageMenu.turnId),
                      },
                    ]
                  : []),
              ]
            : []
        }
        onClose={() => setMessageMenu(null)}
      />

      <ContextMenu
        visible={headerMenuAnchor !== null}
        anchor={headerMenuAnchor}
        items={[
          {
            label: pinned ? 'Désépingler' : 'Épingler',
            icon: pinned ? 'pin-outline' : 'pin',
            onPress: togglePin,
          },
          { label: 'Partager', icon: 'share-outline', onPress: shareConversation },
          {
            label: 'Renommer',
            icon: 'pencil-outline',
            onPress: () => setTitleEditorVisible(true),
          },
          { label: 'Supprimer', icon: 'trash-outline', danger: true, onPress: confirmDelete },
        ]}
        onClose={() => setHeaderMenuAnchor(null)}
      />

      {titleEditorVisible ? (
        <RenameDialog
          initialValue={conversationTitle || 'Nouvelle conversation'}
          onClose={() => setTitleEditorVisible(false)}
          onSave={(title) => {
            if (!activeConversationId) return;
            void renameChatConversation(activeConversationId, title)
              .then((conversation) => {
                titleWasEdited.current = true;
                setConversationTitle(conversation.title);
                setTitleEditorVisible(false);
              })
              .catch((cause: unknown) => showError('Renommage impossible', cause));
          }}
        />
      ) : null}

      <ReferenceSheet
        visible={referenceSource !== null}
        source={referenceSource}
        referenceNumber={referenceNumber}
        onClose={() => {
          setReferenceSource(null);
          setReferenceNumber(null);
        }}
        onOpenDocument={() => {
          const source = referenceSource;
          setReferenceSource(null);
          setReferenceNumber(null);
          if (source?.resourceId) {
            router.push({
              pathname: '/document',
              params: { resourceId: source.resourceId, title: source.name },
            });
          }
        }}
      />

      <AttachDocumentSheet
        visible={attachVisible}
        onClose={() => setAttachVisible(false)}
        documents={documents}
        loading={documentsLoading}
        error={documentsError}
        onSelect={(doc) => {
          setAttachment(doc);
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
  turn: { marginBottom: 32 },
  generating: { marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 12 },
  status: { marginTop: 20, fontSize: 14, color: Colors.textSecondary },
  error: { marginTop: 20, gap: 12 },
  errorText: { fontSize: 14, color: Colors.danger },
  retry: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  answer: { marginTop: 16 },
  sources: { marginTop: 16, marginBottom: 4 },
  hidden: { display: 'none' },
  bottom: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  disclaimer: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
