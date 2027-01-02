import { StyleSheet, Text, TextInput, View } from 'react-native';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  visible: boolean;
  draft: string;
  onChangeDraft: (value: string) => void;
  onClose: () => void;
  onSave: (title: string) => void;
  title?: string;
  placeholder?: string;
  actionLabel?: string;
  maxLength?: number;
};

export default function ConversationTitleSheet({
  visible,
  draft,
  onChangeDraft,
  onClose,
  onSave,
  title = 'Renommer la conversation',
  placeholder = 'Nom de la conversation',
  actionLabel = 'Enregistrer',
  maxLength = 60,
}: Props) {
  const save = () => {
    const value = draft.trim();
    if (value) onSave(value);
  };

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <View style={styles.content}>
        <TextInput
          value={draft}
          onChangeText={onChangeDraft}
          placeholder={placeholder}
          placeholderTextColor={Colors.muted}
          maxLength={maxLength}
          returnKeyType="done"
          onSubmitEditing={save}
          accessibilityLabel={placeholder}
          style={styles.input}
          multiline
        />
        <Pressable
          onPress={save}
          disabled={!draft.trim()}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.button,
            !draft.trim() && styles.buttonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 8 },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  button: {
    minHeight: 48,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  buttonDisabled: { opacity: 0.45 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
