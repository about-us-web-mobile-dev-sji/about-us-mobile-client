import { useLocalSearchParams, useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
import { Box } from '@/src/shared/ui/gluestack/box';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';
import RenameDialog from '@/src/shared/ui/RenameDialog';

type Params = { question?: string; document?: string; documentName?: string; conversationId?: string };

export default function ChatScreen() {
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
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ChatHeader
          title={historyLoading || turns.length === 0 ? 'About-us' : summary.title || 'Nouvelle conversation'}
          onMenuPress={sheets.openDrawer}
          onNewChatPress={() => router.replace('/new-chat')}
          onMorePress={conversation.conversationId && ready ? actions.openMenu : undefined}
        />

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerClassName="px-4 pb-6 pt-2"
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToBottom}
          >
            {historyLoading && (
              <HStack className="mt-6 items-center gap-3">
                <Spinner className="text-primary" />
                <Text className="text-sm text-muted-foreground">Chargement de la conversation…</Text>
              </HStack>
            )}
            {historyError && (
              <VStack className="mt-5 gap-3">
                <Text className="text-sm text-destructive">{historyError}</Text>
                <Pressable onPress={conversation.retryHistory} accessibilityRole="button">
                  <Text className="text-sm font-semibold text-primary">Réessayer</Text>
                </Pressable>
              </VStack>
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

          <Box className={`px-4 pb-3 pt-2 ${messageMenu.editingTurnId !== null ? 'hidden' : ''}`}>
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
            <Text className="mt-2 text-xs text-muted-foreground">About-us peut se tromper. Vérifiez les sources.</Text>
          </Box>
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
    </Box>
  );
}
