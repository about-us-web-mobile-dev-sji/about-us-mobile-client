import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputContentSizeChangeEvent,
} from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  placeholder?: string;
  isGenerating?: boolean;
  onSend: (text: string) => void;
  onStop?: () => void;
  onAttachPress?: () => void;
  attachmentName?: string | null;
  onRemoveAttachment?: () => void;
};

export default function ChatInput({
  placeholder = 'Poser une question',
  isGenerating = false,
  onSend,
  onStop,
  onAttachPress,
  attachmentName,
  onRemoveAttachment,
}: Props) {
  useThemedStyles(styles);
  const [text, setText] = useState('');
  const [inputHeight, setInputHeight] = useState(40);
  const canSend = text.trim().length > 0 && !isGenerating;

  const onContentSizeChange = (event: TextInputContentSizeChangeEvent) => {
    setInputHeight(Math.min(112, Math.max(40, event.nativeEvent.contentSize.height)));
  };

  const handleSend = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View>
      {attachmentName ? (
        <View style={styles.attachment}>
          <PdfIcon width={20} />
          <Text style={styles.attachmentName} numberOfLines={1}>
            {attachmentName}
          </Text>
          <IconButton
            onPress={onRemoveAttachment}
            size={44}
            style={[
              styles.removeAttachmentButton,
              !onRemoveAttachment && styles.disabledButton,
            ]}
            disabled={!onRemoveAttachment}
            accessibilityRole="button"
            accessibilityLabel="Retirer le document"
          >
            <Ionicons name="close" size={18} color={Colors.textSecondary} />
          </IconButton>
        </View>
      ) : null}

      <View style={[styles.container, { minHeight: 60, height: Math.max(60, inputHeight + 20) }]}>
        <IconButton
          onPress={onAttachPress}
          size={44}
          style={[
            styles.smallIconButton,
            !onAttachPress && styles.disabledButton,
          ]}
          disabled={!onAttachPress}
          accessibilityRole="button"
          accessibilityLabel="Ajouter un document"
        >
          <Ionicons name="add" size={28} color={Colors.textPrimary} />
        </IconButton>

        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          style={styles.input}
          multiline
          scrollEnabled={inputHeight >= 112}
          onContentSizeChange={onContentSizeChange}
          textAlignVertical="center"
          onSubmitEditing={handleSend}
        />

        {isGenerating ? (
          <IconButton
            onPress={onStop}
            size={44}
            style={[
              styles.sendHitArea,
              !onStop && styles.disabledButton,
            ]}
            disabled={!onStop}
            accessibilityRole="button"
            accessibilityLabel="Arrêter la génération"
          >
            <View style={styles.send}>
              <View style={styles.stopSquare} />
            </View>
          </IconButton>
        ) : (
          <IconButton
            onPress={handleSend}
            size={44}
            style={styles.sendHitArea}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
          >
            <View style={[styles.send, canSend && styles.sendActive]}>
              <Ionicons
                name="arrow-up"
                size={20}
                color={canSend ? '#FFFFFF' : Colors.textPrimary}
              />
            </View>
          </IconButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  attachment: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  attachmentName: {
    flexShrink: 1,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 20,
    paddingRight: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.inputBackground,
  },
  input: {
    flex: 1,
    maxHeight: 112,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 8,
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dotInactive,
  },
  smallIconButton: { marginHorizontal: -8 },
  removeAttachmentButton: { marginHorizontal: -13, marginVertical: -13 },
  sendHitArea: { marginHorizontal: -4 },
  disabledButton: { opacity: 0.45 },
  sendActive: { backgroundColor: Colors.primary },
  stopSquare: {
    width: 12,
    height: 12,
    borderRadius: 2.5,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
  },
});
