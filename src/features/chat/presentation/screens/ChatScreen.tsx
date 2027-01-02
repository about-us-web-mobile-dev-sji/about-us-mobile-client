import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemedStyles } from '@/src/core/theme/theme';
import { Colors } from '@/src/core/theme/colors';
import { AttachDocumentSheet } from '@/src/features/documents';
import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import ChatInput from '@/src/features/chat/presentation/components/ChatInput';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import ReferenceSheet from '@/src/features/chat/presentation/components/ReferenceSheet';
import SourcesSheet from '@/src/features/chat/presentation/components/SourcesSheet';
import TurnView from '@/src/features/chat/presentation/components/TurnView';
import { useChatScroll } from '@/src/features/chat/presentation/hooks/use-chat-scroll';
import { useChatSheetsViewModel } from '@/src/features/chat/presentation/view-models/use-chat-sheets.view-model';
import { useComposerViewModel } from '@/src/features/chat/presentation/view-models/use-composer.view-model';
import { useConversationActionsViewModel } from '@/src/features/chat/presentation/view-models/use-conversation-actions.view-model';
import { useConversationViewModel } from '@/src/features/chat/presentation/view-models/use-conversation.view-model';
import { useMessageMenuViewModel } from '@/src/features/chat/presentation/view-models/use-message-menu.view-model';
import ContextMenu from '@/src/shared/ui/ContextMenu';
import Pressable from '@/src/shared/ui/InteractivePressable';
import RenameDialog from '@/src/shared/ui/RenameDialog';

type Params = { question?: string; document?: string; documentName?: string; conversationId?: string };

export default function ChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const conversation = useConversationViewModel({
    question: params.question?.trim(),
    attachment: params.document
      ? { documentId: params.document, documentName: params.documentName ?? 'Document' }
      : undefined,
    conversationId: params.conversationId,
  });
  const actions = useConversationActionsViewModel(conversation);
  const messageMenu = useMessageMenuViewModel(conversation.canEdit);
  const sheets = useChatSheetsViewModel(conversation.turns);
  const composer = useComposerViewModel(conversation.ask);
  const { scrollRef, scrollToBottom, trackTurn } = useChatScroll(conversation.turns, messageMenu.editingTurnId);
  const { turns, summary, historyLoading, historyError } = conversation;
  const ready = !historyLoading && !historyError;

  return (
    <SafeAreaView style={styles.container}>
      <ChatHeader
        title={historyLoading || turns.length === 0 ? 'About-us' : summary.title || 'Nouvelle conversation'}
        onMenuPress={sheets.openDrawer}
        onNewChatPress={() => router.replace('/new-chat')}
        onMorePress={conversation.conversationId && ready ? actions.openMenu : undefined}
      />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
          {historyError && (
            <View style={styles.error}>
              <Text style={styles.errorText}>{historyError}</Text>
              <Pressable onPress={conversation.retryHistory} accessibilityRole="button">
                <Text style={styles.retry}>Réessayer</Text>
              </Pressable>
            </View>
          )}
          {ready &&
            turns.map((turn) => (
              <TurnView
                key={turn.id}
                turn={turn}
                editing={messageMenu.editingTurnId === turn.id}
                questionHighlighted={messageMenu.isHighlighted(turn.id, 'question')}
                answerHighlighted={messageMenu.isHighlighted(turn.id, 'answer')}
                onLayout={(event) => trackTurn(turn.id, event)}
                onQuestionLongPress={(item, anchor) => void messageMenu.open(item, 'question', anchor)}
                onAnswerLongPress={(item, anchor) => void messageMenu.open(item, 'answer', anchor)}
                onCancelEdit={messageMenu.stopEditing}
                onSubmitEdit={(turnId, question) => {
                  messageMenu.stopEditing();
                  conversation.rewrite(turnId, question);
                }}
                onRetry={conversation.retry}
                onRegenerate={conversation.regenerate}
                onOpenSources={sheets.openSources}
                onCitePress={sheets.openCitation}
              />
            ))}
        </ScrollView>

        <View style={[styles.bottom, messageMenu.editingTurnId !== null && styles.hidden]}>
          {ready && (
            <ChatInput
              isGenerating={conversation.lastTurn?.status === 'pending'}
              onStop={conversation.stop}
              onAttachPress={composer.picker.open}
              attachmentName={composer.attachment?.documentName ?? null}
              onRemoveAttachment={composer.removeAttachment}
              onSend={composer.send}
            />
          )}
          <Text style={styles.disclaimer}>About-us peut se tromper. Vérifiez les sources.</Text>
        </View>
      </KeyboardAvoidingView>

      <SourcesSheet
        visible={sheets.sourcesVisible}
        sources={sheets.sources}
        onClose={sheets.closeSources}
        onSelect={sheets.openSourceDocument}
      />

      <DrawerMenu
        visible={sheets.drawerVisible}
        onClose={sheets.closeDrawer}
        activeConversationId={conversation.conversationId}
      />

      <ContextMenu
        visible={messageMenu.menu !== null}
        anchor={messageMenu.menu?.anchor ?? null}
        header={messageMenu.menu?.date}
        items={[
          { label: 'Copier', icon: 'copy-outline', onPress: messageMenu.copy },
          ...(messageMenu.menu?.canEdit
            ? [{ label: 'Modifier', icon: 'pencil-outline' as const, onPress: messageMenu.startEditing }]
            : []),
        ]}
        onClose={messageMenu.close}
      />

      <ContextMenu
        visible={actions.menuAnchor !== null}
        anchor={actions.menuAnchor}
        items={[
          {
            label: summary.isPinned ? 'Désépingler' : 'Épingler',
            icon: summary.isPinned ? 'pin-outline' : 'pin',
            onPress: actions.togglePin,
          },
          { label: 'Partager', icon: 'share-outline', onPress: actions.share },
          { label: 'Renommer', icon: 'pencil-outline', onPress: actions.startRename },
          { label: 'Supprimer', icon: 'trash-outline', danger: true, onPress: actions.confirmDelete },
        ]}
        onClose={actions.closeMenu}
      />

      {actions.renaming ? (
        <RenameDialog
          initialValue={summary.title || 'Nouvelle conversation'}
          onClose={actions.cancelRename}
          onSave={actions.rename}
        />
      ) : null}

      <ReferenceSheet
        visible={sheets.citation !== null}
        source={sheets.citation?.source ?? null}
        referenceNumber={sheets.citation?.number ?? null}
        onClose={sheets.closeCitation}
        onOpenDocument={() => sheets.citation && sheets.openSourceDocument(sheets.citation.source)}
      />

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
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  generating: { marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 12 },
  status: { marginTop: 20, fontSize: 14, color: Colors.textSecondary },
  error: { marginTop: 20, gap: 12 },
  errorText: { fontSize: 14, color: Colors.danger },
  retry: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  hidden: { display: 'none' },
  bottom: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  disclaimer: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
