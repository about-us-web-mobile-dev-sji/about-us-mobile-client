import { useCallback, useState } from 'react';
import type { TextInputContentSizeChangeEvent } from 'react-native';

const MIN_HEIGHT = 40;
const MAX_HEIGHT = 112;

/** Texte de la zone de saisie, hauteur qui suit le contenu (40 à 112), envoi. */
export function useChatInput(onSend: (text: string) => void, isGenerating: boolean) {
  const [text, setText] = useState('');
  const [height, setHeight] = useState(MIN_HEIGHT);
  const canSend = text.trim().length > 0 && !isGenerating;

  const onContentSizeChange = useCallback((event: TextInputContentSizeChangeEvent) => {
    setHeight(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, event.nativeEvent.contentSize.height)));
  }, []);

  const send = useCallback(() => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  }, [canSend, onSend, text]);

  return { text, setText, height, scrollable: height >= MAX_HEIGHT, canSend, onContentSizeChange, send };
}
