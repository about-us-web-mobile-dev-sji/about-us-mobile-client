import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Keyboard, Share } from 'react-native';

import { chatModule } from '@/src/app.module';
import type { ConversationViewModel } from '@/src/features/chat/presentation/view-models/use-conversation.view-model';
import { formatConversationForSharing } from '@/src/features/chat/presentation/formatters/conversation-share.formatter';
import { errorMessage } from '@/src/core/errors/error-message';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';

/** Menu « … » de l'en-tête : épingler, partager, renommer, supprimer la conversation. */
export function useConversationActionsViewModel(conversation: ConversationViewModel) {
  const router = useRouter();
  const dialog = useDialog();
  const showError = useCallback(
    (title: string, error: unknown) => dialog.alert(title, errorMessage(error, 'Veuillez réessayer.')),
    [dialog],
  );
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
  }, [applySummary, conversationId, showError, summary.isPinned]);

  const share = useCallback(() => {
    void Share.share({ message: formatConversationForSharing(summary.title, turns) }).catch(
      (error: unknown) => showError('Partage impossible', error),
    );
  }, [showError, summary.title, turns]);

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
    [applySummary, conversationId, showError],
  );

  const confirmDelete = useCallback(async () => {
    if (!conversationId) return;
    const confirmed = await dialog.confirm({
      title: 'Supprimer la conversation ?',
      message: 'Cette action est définitive.',
      confirmLabel: 'Supprimer',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await chatModule.deleteConversation.execute(conversationId);
      cancelPending();
      router.replace('/new-chat');
    } catch (error) {
      showError('Suppression impossible', error);
    }
  }, [cancelPending, conversationId, dialog, router, showError]);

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
