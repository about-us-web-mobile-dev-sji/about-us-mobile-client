import * as Haptics from 'expo-haptics';
import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { authModule, chatModule } from '@/src/app.module';
import { sortConversations, type ConversationSummary } from '@/src/features/chat/domain/models/conversation';
import { errorMessage } from '@/src/core/errors/error-message';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import { useDialog } from '@/src/shared/ui/dialog/dialog.context';
import type { CurrentUser } from '@/src/features/auth';
import { groupConversations } from '@/src/features/chat/presentation/formatters/conversation-groups.formatter';

/**
 * Menu latéral : historique rechargé à chaque ouverture, menu d'une conversation
 * (épingler, renommer, supprimer) et navigation.
 */
export function useConversationDrawerViewModel(
  visible: boolean,
  onClose: () => void,
  activeConversationId?: string,
) {
  const router = useRouter();
  const dialog = useDialog();
  const alertError = useCallback(
    (title: string, error: unknown, fallback: string) => dialog.alert(title, errorMessage(error, fallback)),
    [dialog],
  );
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [menu, setMenu] = useState<{ conversation: ConversationSummary; anchor: ContextMenuAnchor } | null>(null);
  const [renaming, setRenaming] = useState<ConversationSummary | null>(null);
  const [query, setQuery] = useState('');
  const [user, setUser] = useState<CurrentUser | null>(null);

  // Profil affiché en bas du menu.
  useEffect(() => {
    if (!visible || user) return;
    authModule.getCurrentUser.execute().then(setUser).catch(() => {});
  }, [user, visible]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    chatModule.listConversations
      .execute()
      .then((items) => {
        if (!active) return;
        setConversations(items);
        setError(null);
        setLoaded(true);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Impossible de charger l'historique.");
        setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [reloadCount, visible]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const closeDrawer = useCallback(() => {
    setLoaded(false);
    setError(null);
    setMenu(null);
    onClose();
  }, [onClose]);

  /** Retour ou appui sur le fond : ferme d'abord le renommage, puis le menu, puis le panneau. */
  const requestClose = useCallback(() => {
    if (renaming) return setRenaming(null);
    if (menu) return setMenu(null);
    closeDrawer();
  }, [closeDrawer, menu, renaming]);

  const go = useCallback(
    (target: Href, replace = false) => {
      closeDrawer();
      if (replace) router.replace(target);
      else router.push(target);
    },
    [closeDrawer, router],
  );

  const openConversation = useCallback(
    (conversation: ConversationSummary) => go({ pathname: '/chat', params: { conversationId: conversation.id } }),
    [go],
  );

  const openMenu = useCallback(async (conversation: ConversationSummary, anchor: ContextMenuAnchor) => {
    if (Platform.OS !== 'web') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setMenu({ conversation, anchor });
  }, []);

  const closeMenu = useCallback(() => setMenu(null), []);

  const togglePin = useCallback(() => {
    if (!menu) return;
    const { conversation } = menu;
    setMenu(null);
    void chatModule.togglePinConversation
      .execute(conversation.id, conversation.isPinned)
      .then((updated) =>
        setConversations((current) =>
          sortConversations(current.map((item) => (item.id === updated.id ? updated : item))),
        ),
      )
      .catch((cause: unknown) =>
        alertError('Action indisponible', cause, "L'épinglage dépend du backend (endpoint PATCH /chat/conversations/:id/pin)."),
      );
  }, [alertError, menu]);

  const startRename = useCallback(() => {
    if (!menu) return;
    setRenaming(menu.conversation);
    setMenu(null);
  }, [menu]);

  const cancelRename = useCallback(() => setRenaming(null), []);

  const rename = useCallback(
    (title: string) => {
      if (!renaming) return;
      void chatModule.renameConversation
        .execute(renaming.id, title)
        .then((updated) => {
          setConversations((current) => current.map((item) => (item.id === updated.id ? updated : item)));
          setRenaming(null);
        })
        .catch((cause: unknown) =>
          alertError('Renommage impossible', cause, "Le nom de la conversation n'a pas pu être enregistré."),
        );
    },
    [alertError, renaming],
  );

  const confirmDelete = useCallback(async () => {
    if (!menu) return;
    const { conversation } = menu;
    setMenu(null);
    const confirmed = await dialog.confirm({
      title: 'Supprimer la conversation ?',
      message: 'Cette action est définitive.',
      confirmLabel: 'Supprimer',
      destructive: true,
    });
    if (!confirmed) return;
    try {
      await chatModule.deleteConversation.execute(conversation.id);
      setConversations((current) => current.filter((item) => item.id !== conversation.id));
      if (activeConversationId === conversation.id) go('/new-chat', true);
    } catch (cause) {
      alertError('Suppression impossible', cause, "La conversation n'a pas pu être supprimée.");
    }
  }, [activeConversationId, alertError, dialog, go, menu]);

  return {
    conversations,
    groups: groupConversations(conversations, query),
    query,
    setQuery,
    user,
    loading: visible && !loaded,
    error,
    reload,
    requestClose,
    go,
    openConversation,
    menu,
    openMenu,
    closeMenu,
    togglePin,
    startRename,
    cancelRename,
    rename,
    renaming,
    confirmDelete,
  };
}
