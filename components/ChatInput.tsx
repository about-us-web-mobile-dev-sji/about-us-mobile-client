import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import PdfIcon from '@/components/PdfIcon';
import { Colors } from '@/constants/colors';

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
  const canSend = text.trim().length > 0 && !isGenerating;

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
          <Pressable
            onPress={onRemoveAttachment}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Retirer le document"
          >
            <Ionicons name="close" size={18} color={Colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.container}>
        <Pressable
          onPress={onAttachPress}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Ajouter un document"
        >
          <Ionicons name="add" size={28} color={Colors.textPrimary} />
        </Pressable>

        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        <Pressable
          onPress={() =>
            Alert.alert('Dictée vocale', 'La dictée vocale est simulée dans cette maquette.')
          }
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Dicter"
        >
          <Ionicons name="mic-outline" size={24} color={Colors.textPrimary} />
        </Pressable>

        {isGenerating ? (
          <Pressable
            onPress={onStop}
            accessibilityRole="button"
            accessibilityLabel="Arrêter la génération"
            style={styles.send}
          >
            <View style={styles.stopSquare} />
          </Pressable>
        ) : (
          <Pressable
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
            style={[styles.send, canSend && styles.sendActive]}
          >
            <Ionicons
              name="arrow-up"
              size={20}
              color={canSend ? '#FFFFFF' : Colors.textPrimary}
            />
          </Pressable>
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
    paddingHorizontal: 10,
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
    height: 60,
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
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dotInactive,
  },
  sendActive: { backgroundColor: Colors.primary },
  stopSquare: {
    width: 12,
    height: 12,
    borderRadius: 2.5,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
  },
});
