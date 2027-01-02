import { createContext, useContext } from 'react';

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Action irréversible : bouton de confirmation en rouge. */
  destructive?: boolean;
};

export type Dialog = {
  /** Message d'information ou d'erreur, avec un seul bouton « OK ». */
  alert(title: string, message: string): void;
  /** Demande de confirmation ; `true` si l'utilisateur confirme. */
  confirm(options: ConfirmOptions): Promise<boolean>;
};

export const DialogContext = createContext<Dialog | null>(null);

/** Boîtes de dialogue de l'application (AlertDialog gluestack), à la place de l'Alert natif. */
export function useDialog(): Dialog {
  const dialog = useContext(DialogContext);
  if (!dialog) throw new Error('useDialog must be used within DialogProvider.');
  return dialog;
}
