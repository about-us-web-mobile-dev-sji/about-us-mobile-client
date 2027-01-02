import { useMessageEditor } from '@/src/features/chat/presentation/hooks/use-message-editor';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Textarea, TextareaInput } from '@/src/shared/ui/gluestack/textarea';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  initialValue: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
};

/** Modification d'une question déjà posée. */
export default function MessageEditor({ initialValue, onCancel, onSubmit }: Props) {
  const editor = useMessageEditor(initialValue);
  return (
    <VStack className="self-stretch rounded-[22px] bg-primary/10 p-3">
      <Textarea className="h-auto max-h-40 border-0 bg-transparent">
        <TextareaInput
          value={editor.value}
          onChangeText={editor.setValue}
          maxLength={4000}
          multiline
          autoFocus
          accessibilityLabel="Modifier le message"
          className="px-1 text-base leading-6 text-foreground"
          textAlignVertical="top"
        />
      </Textarea>
      <HStack className="mt-2 justify-end gap-2">
        <Button variant="ghost" className="h-9 rounded-full px-4" onPress={onCancel}>
          <ButtonText className="text-sm font-semibold text-muted-foreground">Annuler</ButtonText>
        </Button>
        <Button className="h-9 rounded-full px-4" isDisabled={!editor.canSend} onPress={() => onSubmit(editor.trimmed)}>
          <ButtonText className="text-sm font-bold text-primary-foreground">Envoyer</ButtonText>
        </Button>
      </HStack>
    </VStack>
  );
}
