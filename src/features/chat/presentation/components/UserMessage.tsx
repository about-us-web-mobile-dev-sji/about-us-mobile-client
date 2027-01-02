import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import MessageEditor from '@/src/features/chat/presentation/components/MessageEditor';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  text: string;
  attachmentName?: string;
  onLongPress?: (anchor: ContextMenuAnchor) => void;
  highlighted?: boolean;
  editing?: boolean;
  onCancelEdit?: () => void;
  onSubmitEdit?: (text: string) => void;
};

/** Bulle de question, alignée à droite, avec son document joint ; éditable sur place. */
export default function UserMessage({ text, attachmentName, onLongPress, highlighted, editing, onCancelEdit, onSubmitEdit }: Props) {
  return (
    <VStack className="items-end">
      {attachmentName ? (
        <HStack className="mb-1.5 max-w-[82%] items-center gap-2 rounded-[18px] border border-border bg-card px-4 py-2.5">
          <PdfIcon width={24} />
          <Text className="shrink text-sm font-medium text-foreground" numberOfLines={2}>
            {attachmentName}
          </Text>
        </HStack>
      ) : null}

      {editing ? (
        <MessageEditor
          initialValue={text}
          onCancel={() => onCancelEdit?.()}
          onSubmit={(value) => onSubmitEdit?.(value)}
        />
      ) : text ? (
        <Pressable
          disabled={!onLongPress}
          onLongPress={(event) => {
            // Le menu s'ouvre au point touché.
            const { pageX, pageY } = event.nativeEvent;
            onLongPress?.({ x: pageX - 1, y: pageY - 1, width: 2, height: 2 });
          }}
          delayLongPress={350}
          className={`max-w-[82%] rounded-[22px] bg-primary/10 px-4 py-2.5 ${highlighted ? 'opacity-90' : ''}`}
          accessibilityRole={onLongPress ? 'button' : undefined}
          accessibilityLabel="Message utilisateur"
        >
          <Text className="text-base leading-6 text-foreground">{text}</Text>
        </Pressable>
      ) : null}
    </VStack>
  );
}
