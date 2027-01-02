import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';

import { DialogContext, type ConfirmOptions, type Dialog } from '@/src/shared/ui/dialog/dialog.context';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/src/shared/ui/gluestack/alert-dialog';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';

type Open = ConfirmOptions & { kind: 'alert' | 'confirm' };

/** Affiche une boîte de dialogue à la fois ; une nouvelle demande remplace la précédente. */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open | null>(null);
  const resolver = useRef<((confirmed: boolean) => void) | null>(null);

  const close = useCallback((confirmed: boolean) => {
    resolver.current?.(confirmed);
    resolver.current = null;
    setOpen(null);
  }, []);

  const dialog = useMemo<Dialog>(
    () => ({
      alert: (title, message) => {
        resolver.current?.(false);
        resolver.current = null;
        setOpen({ kind: 'alert', title, message, confirmLabel: 'OK' });
      },
      confirm: (options) =>
        new Promise<boolean>((resolve) => {
          resolver.current?.(false);
          resolver.current = resolve;
          setOpen({ kind: 'confirm', ...options });
        }),
    }),
    [],
  );

  return (
    <DialogContext.Provider value={dialog}>
      {children}
      <AlertDialog isOpen={open !== null} onClose={() => close(false)} size="md">
        <AlertDialogBackdrop />
        <AlertDialogContent className="w-full max-w-[340px] rounded-2xl p-5">
          <AlertDialogHeader>
            <Heading className="text-lg font-bold text-foreground">{open?.title}</Heading>
          </AlertDialogHeader>
          <AlertDialogBody className="mt-2">
            <Text className="text-[15px] leading-[22px] text-muted-foreground">{open?.message}</Text>
          </AlertDialogBody>
          <AlertDialogFooter className="mt-5 justify-end gap-2">
            {open?.kind === 'confirm' ? (
              <Button variant="ghost" className="h-10 rounded-full px-4" onPress={() => close(false)}>
                <ButtonText className="text-sm font-semibold text-muted-foreground">
                  {open.cancelLabel ?? 'Annuler'}
                </ButtonText>
              </Button>
            ) : null}
            <Button
              variant={open?.destructive ? 'destructive' : 'default'}
              className="h-10 rounded-full px-4"
              onPress={() => close(true)}
            >
              <ButtonText className="text-sm font-bold text-primary-foreground">{open?.confirmLabel}</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DialogContext.Provider>
  );
}
