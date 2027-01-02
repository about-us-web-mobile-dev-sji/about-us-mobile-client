import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import Pressable from '@/src/shared/ui/InteractivePressable';
import PdfIcon from '@/src/shared/ui/PdfIcon';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  text: string;
  pendingLabel?: string;
  attachmentName?: string;
  onLongPress?: (anchor: { x: number; y: number; width: number; height: number }) => void;
  highlighted?: boolean;
  editing?: boolean;
  onCancelEdit?: () => void;
  onSubmitEdit?: (text: string) => void;
};

export default function UserMessage({ text, pendingLabel, attachmentName, onLongPress, highlighted, editing, onCancelEdit, onSubmitEdit }: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.row}>
      {attachmentName ? (
        <View style={styles.attachmentBubble}>
          <PdfIcon width={24} />
          <Text style={styles.attachmentText} numberOfLines={2}>
            {attachmentName}
          </Text>
        </View>
      ) : null}

      {editing ? (
        <MessageEditor
          initialValue={text}
          onCancel={() => onCancelEdit?.()}
          onSubmit={(value) => onSubmitEdit?.(value)}
        />
      ) : text ? (
        <Pressable
          feedback={false}
          disabled={!onLongPress}
          onLongPress={(e) => {
            const { pageX, pageY } = e.nativeEvent;
            // Use press location as anchor; width/height small so menu positions near finger.
            onLongPress?.({ x: pageX - 1, y: pageY - 1, width: 2, height: 2 });
          }}
          delayLongPress={350}
          style={[styles.bubble, highlighted && styles.highlighted]}
          accessibilityRole={onLongPress ? 'button' : undefined}
          accessibilityLabel="Message utilisateur"
        >
          <Text style={styles.text}>{text}</Text>
        </Pressable>
      ) : null}

      {pendingLabel ? (
        <View style={styles.pending}>
          <Ionicons name="time-outline" size={16} color={Colors.textPrimary} />
          <Text style={styles.pendingText}>{pendingLabel}</Text>
        </View>
      ) : null}
    </View>
  );
}

function MessageEditor({
  initialValue,
  onCancel,
  onSubmit,
}: {
  initialValue: string;
  onCancel: () => void;
  onSubmit: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);
  const canSend = value.trim().length > 0 && value.trim() !== initialValue.trim();

  return (
    <View style={styles.editor}>
      <TextInput
        value={value}
        onChangeText={setValue}
        maxLength={4000}
        multiline
        autoFocus
        accessibilityLabel="Modifier le message"
        style={styles.editorInput}
      />
      <View style={styles.editorActions}>
        <Pressable onPress={onCancel} accessibilityRole="button" style={styles.editorButton}>
          <Text style={styles.cancelText}>Annuler</Text>
        </Pressable>
        <Pressable
          onPress={() => onSubmit(value.trim())}
          disabled={!canSend}
          accessibilityRole="button"
          style={[styles.editorButton, styles.sendButton, !canSend && styles.disabled]}
        >
          <Text style={styles.sendText}>Envoyer</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  editor: {
    alignSelf: 'stretch',
    padding: 12,
    borderRadius: 22,
    backgroundColor: Colors.tint,
  },
  editorInput: {
    maxHeight: 160,
    paddingHorizontal: 4,
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
    textAlignVertical: 'top',
  },
  editorActions: { marginTop: 8, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  editorButton: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  sendButton: { backgroundColor: Colors.primary },
  sendText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  disabled: { opacity: 0.45 },
  row: { alignItems: 'flex-end' },
  attachmentBubble: {
    maxWidth: '82%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  attachmentText: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: Colors.tint,
  },
  highlighted: {
    opacity: 0.92,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.textPrimary,
  },
  pending: {
    marginTop: 8,
    marginRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pendingText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
