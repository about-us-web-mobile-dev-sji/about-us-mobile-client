import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';
import { Platform } from 'react-native';

import type { Turn } from '@/src/features/chat/domain/models/turn';
import { formatMessageDate } from '@/src/features/chat/presentation/formatters/message-date.formatter';
import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';

type OpenMenu = {
  turnId: string;
  role: 'question' | 'answer';
  text: string;
  date: string;
  canEdit: boolean;
  anchor: ContextMenuAnchor;
};

/** Menu d'un appui long sur un message : copier, et modifier une question. */
export function useMessageMenuViewModel(canEdit: (turn: Turn) => boolean) {
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const [editingTurnId, setEditingTurnId] = useState<string | null>(null);

  const open = useCallback(
    async (turn: Turn, role: OpenMenu['role'], anchor: ContextMenuAnchor) => {
      if (turn.status === 'pending') return;
      if (Platform.OS !== 'web') {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      setMenu({
        turnId: turn.id,
        role,
        text: role === 'question' ? turn.question : turn.answer,
        date: formatMessageDate(role === 'question' ? turn.askedAt : turn.answeredAt),
        canEdit: role === 'question' && canEdit(turn),
        anchor,
      });
    },
    [canEdit],
  );

  const close = useCallback(() => setMenu(null), []);

  const copy = useCallback(() => {
    if (menu) void Clipboard.setStringAsync(menu.text);
  }, [menu]);

  const startEditing = useCallback(() => {
    if (menu) setEditingTurnId(menu.turnId);
  }, [menu]);

  const stopEditing = useCallback(() => setEditingTurnId(null), []);

  const isHighlighted = useCallback(
    (turnId: string, role: OpenMenu['role']) => menu?.turnId === turnId && menu.role === role,
    [menu],
  );

  return { menu, open, close, copy, editingTurnId, startEditing, stopEditing, isHighlighted };
}
