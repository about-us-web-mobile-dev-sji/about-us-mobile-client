import { useState } from 'react';

/** Texte d'une question en cours de modification ; envoi possible s'il a changé. */
export function useMessageEditor(initialValue: string) {
  const [value, setValue] = useState(initialValue);
  const canSend = value.trim().length > 0 && value.trim() !== initialValue.trim();
  return { value, setValue, canSend, trimmed: value.trim() };
}
