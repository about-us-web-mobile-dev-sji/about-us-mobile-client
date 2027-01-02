import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Keyboard, Share } from 'react-native';

import { chatModule } from '@/src/app.module';
import type { ConversationViewModel } from '@/src/features/chat/presentation/view-models/use-conversation.view-model';
import { formatConversationForSharing } from '@/src/features/chat/presentation/formatters/conversation-share.formatter';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';

function showError(title: string, error: unknown) {
  Alert.alert(title, error instanceof Error ? error.message : 'Veuillez réessayer.');
}

/** Menu « … » de l'en-tête : épingler, partager, renommer, supprimer la conversation. */
export function useConversationActionsViewModel(conversation: ConversationViewModel) {
  const router = useRouter();
  const { conversationId, summary, turns, applySummary, cancelPending } = conversation;
  const [menuAnchor, setMenuAnchor] = useState<ContextMenuAnchor | null>(null);
  const [renaming, setRenaming] = useState(false);

  const openMenu = useCallback(
    (anchor: ContextMenuAnchor) => {
      Keyboard.dismiss();
      setMenuAnchor(anchor);
      if (!conversationId) return;
      // Le titre ou l'épinglage ont pu changer depuis le menu latéral.
      void chatModule.listConversations
        .execute()
        .then((items) => {
          const current = items.find((item) => item.id === conversationId);
          if (current) applySummary({ title: current.title, isPinned: current.isPinned });
        })
        .catch(() => {});
    },
    [applySummary, conversationId],
  );

  const closeMenu = useCallback(() => setMenuAnchor(null), []);

  const togglePin = useCallback(() => {
    if (!conversationId) return;
    void chatModule.togglePinConversation
      .execute(conversationId, summary.isPinned)
      .then((updated) => applySummary({ isPinned: updated.isPinned }))
      .catch((error: unknown) => showError('Épinglage impossible', error));
  }, [applySummary, conversationId, summary.isPinned]);

  const share = useCallback(() => {
    void Share.share({ message: formatConversationForSharing(summary.title, turns) }).catch(
      (error: unknown) => showError('Partage impossible', error),
    );
  }, [summary.title, turns]);

  const startRename = useCallback(() => setRenaming(true), []);
  const cancelRename = useCallback(() => setRenaming(false), []);

  const rename = useCallback(
    (title: string) => {
      if (!conversationId) return;
      void chatModule.renameConversation
        .execute(conversationId, title)
        .then((updated) => {
          applySummary({ title: updated.title }, { renamedByUser: true });
          setRenaming(false);
        })
        .catch((error: unknown) => showError('Renommage impossible', error));
    },
    [applySummary, conversationId],
  );

  const confirmDelete = useCallback(() => {
    if (!conversationId) return;
    Alert.alert('Supprimer la conversation ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void chatModule.deleteConversation
            .execute(conversationId)
            .then(() => {
              cancelPending();
              router.replace('/new-chat');
            })
            .catch((error: unknown) => showError('Suppression impossible', error));
        },
      },
    ]);
  }, [cancelPending, conversationId, router]);

  return {
    menuAnchor,
    openMenu,
    closeMenu,
    togglePin,
    share,
    renaming,
    startRename,
    cancelRename,
    rename,
    confirmDelete,
  };
}
