import { useCallback, useEffect, useRef } from 'react';
import { Keyboard, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';

/**
 * Défilement du fil : en bas à chaque nouveau contenu, sauf pendant la modification
 * d'une question, où l'on reste sur la question modifiée (clavier compris).
 */
export function useChatScroll(contentKey: unknown, editingTurnId: string | null) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsets = useRef(new Map<string, number>());
  const editing = useRef<string | null>(null);

  useEffect(() => {
    editing.current = editingTurnId;
    if (!editingTurnId) return;
    const scrollToEdited = () => {
      const y = offsets.current.get(editingTurnId);
      if (y !== undefined) scrollRef.current?.scrollTo({ y, animated: true });
    };
    const timer = setTimeout(scrollToEdited, 300);
    const subscription = Keyboard.addListener('keyboardDidShow', scrollToEdited);
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [editingTurnId]);

  // Déclaré après l'effet ci-dessus : `editing` est déjà à jour quand on défile.
  const scrollToBottom = useCallback(() => {
    if (editing.current) return;
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }, []);

  useEffect(scrollToBottom, [contentKey, scrollToBottom]);

  /** Position d'un tour, pour y revenir pendant sa modification. */
  const trackTurn = useCallback((turnId: string, event: LayoutChangeEvent) => {
    offsets.current.set(turnId, event.nativeEvent.layout.y);
  }, []);

  return { scrollRef, scrollToBottom, trackTurn };
}
