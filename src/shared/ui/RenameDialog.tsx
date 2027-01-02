import { useState } from 'react';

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
import { Input, InputField } from '@/src/shared/ui/gluestack/input';

type Props = {
  initialValue: string;
  onClose: () => void;
  onSave: (title: string) => void;
};

/** Boîte de dialogue de renommage. À monter uniquement quand elle doit être visible. */
export default function RenameDialog({ initialValue, onClose, onSave }: Props) {
  const [value, setValue] = useState(initialValue);
  const title = value.trim();
  const save = () => {
    if (title) onSave(title);
  };

  return (
    <AlertDialog isOpen onClose={onClose} size="sm">
      <AlertDialogBackdrop />
      <AlertDialogContent className="w-full max-w-[320px] rounded-2xl p-4">
        <AlertDialogHeader>
          <Heading className="text-base font-bold text-foreground">Renommer la conversation</Heading>
        </AlertDialogHeader>
        <AlertDialogBody className="mt-3">
          <Input className="h-11 rounded-xl border-border">
            <InputField
              value={value}
              onChangeText={setValue}
              maxLength={120}
              autoFocus
              selectTextOnFocus
              returnKeyType="done"
              onSubmitEditing={save}
              accessibilityLabel="Nom de la conversation"
              className="text-[15px] text-foreground"
            />
          </Input>
        </AlertDialogBody>
        <AlertDialogFooter className="mt-4 justify-end gap-2">
          <Button variant="ghost" className="h-10 rounded-full px-4" onPress={onClose}>
            <ButtonText className="text-sm font-semibold text-muted-foreground">Annuler</ButtonText>
          </Button>
          <Button className="h-10 rounded-full px-4" onPress={save} isDisabled={!title}>
            <ButtonText className="text-sm font-bold text-primary-foreground">Enregistrer</ButtonText>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
