import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { useChatInput } from '@/src/features/chat/presentation/hooks/use-chat-input';
import IconButton from '@/src/shared/ui/IconButton';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Box } from '@/src/shared/ui/gluestack/box';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Text } from '@/src/shared/ui/gluestack/text';
import { Textarea, TextareaInput } from '@/src/shared/ui/gluestack/textarea';

type Props = {
  placeholder?: string;
  isGenerating?: boolean;
  onSend: (text: string) => void;
  onStop?: () => void;
  onAttachPress?: () => void;
  attachmentName?: string | null;
  onRemoveAttachment?: () => void;
};

/** Zone de saisie : document joint, question, envoi ou arrêt de la génération. */
export default function ChatInput({
  placeholder = 'Poser une question',
  isGenerating = false,
  onSend,
  onStop,
  onAttachPress,
  attachmentName,
  onRemoveAttachment,
}: Props) {
  const { colors } = useTheme();
  const input = useChatInput(onSend, isGenerating);

  return (
    <Box>
      {attachmentName ? (
        <HStack className="mb-2 max-w-full items-center gap-2 self-start rounded-xl border border-border bg-card px-3 py-2">
          <PdfIcon width={20} />
          <Text className="shrink text-[13px] text-foreground" numberOfLines={1}>
            {attachmentName}
          </Text>
          <IconButton
            onPress={onRemoveAttachment}
            disabled={!onRemoveAttachment}
            className="-m-[13px]"
            accessibilityRole="button"
            accessibilityLabel="Retirer le document"
          >
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </IconButton>
        </HStack>
      ) : null}

      <HStack
        className="items-center gap-3 rounded-[30px] border border-border bg-field pl-5 pr-3"
        style={{ minHeight: 56, height: Math.max(56, input.height + 16) }}
      >
        <IconButton
          onPress={onAttachPress}
          disabled={!onAttachPress}
          className="-mx-2"
          accessibilityRole="button"
          accessibilityLabel="Ajouter un document"
        >
          <Ionicons name="add" size={28} color={colors.text} />
        </IconButton>

        <Textarea className="h-auto max-h-28 flex-1 border-0 bg-transparent">
          <TextareaInput
            value={input.text}
            onChangeText={input.setText}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            className="px-0 py-2 text-[15px] text-foreground"
            multiline
            scrollEnabled={input.scrollable}
            onContentSizeChange={input.onContentSizeChange}
            textAlignVertical="center"
            onSubmitEditing={input.send}
          />
        </Textarea>

        {isGenerating ? (
          <IconButton
            onPress={onStop}
            disabled={!onStop}
            className="-mx-1"
            accessibilityRole="button"
            accessibilityLabel="Arrêter la génération"
          >
            <Box className="h-9 w-9 items-center justify-center rounded-full bg-border">
              <Box className="h-3 w-3 rounded-[2.5px] border-2 border-foreground" />
            </Box>
          </IconButton>
        ) : (
          <IconButton
            onPress={input.send}
            disabled={!input.canSend}
            className="-mx-1"
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
          >
            <Box className={`h-9 w-9 items-center justify-center rounded-full ${input.canSend ? 'bg-primary' : 'bg-border'}`}>
              <Ionicons name="arrow-up" size={20} color={input.canSend ? '#FFFFFF' : colors.text} />
            </Box>
          </IconButton>
        )}
      </HStack>
    </Box>
  );
}
