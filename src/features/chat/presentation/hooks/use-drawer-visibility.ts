import { useCallback, useState } from 'react';

/** Ouverture et fermeture du menu latéral. */
export function useDrawerVisibility() {
  const [visible, setVisible] = useState(false);
  const open = useCallback(() => setVisible(true), []);
  const close = useCallback(() => setVisible(false), []);
  return { visible, open, close };
}
