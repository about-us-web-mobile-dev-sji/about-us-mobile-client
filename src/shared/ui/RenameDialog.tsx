import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable as NativePressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  initialValue: string;
  onClose: () => void;
  onSave: (title: string) => void;
  /** Rendu en surimpression dans un Modal déjà ouvert (sidebar). */
  inline?: boolean;
};

/** À monter uniquement quand le popup doit être visible. */
export default function RenameDialog({ initialValue, onClose, onSave, inline = false }: Props) {
  const [value, setValue] = useState(initialValue);
  const canSave = value.trim().length > 0;
  const save = () => {
    if (canSave) onSave(value.trim());
  };

  const content = (
    <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
      <NativePressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityLabel="Fermer"
      />
      <View style={styles.card}>
        <Text style={styles.title}>Renommer la conversation</Text>
        <TextInput
          value={value}
          onChangeText={setValue}
          maxLength={120}
          autoFocus
          selectTextOnFocus
          returnKeyType="done"
          onSubmitEditing={save}
          accessibilityLabel="Nom de la conversation"
          style={styles.input}
        />
        <View style={styles.actions}>
          <Pressable onPress={onClose} accessibilityRole="button" style={styles.button}>
            <Text style={styles.cancel}>Annuler</Text>
          </Pressable>
          <Pressable
            onPress={save}
            disabled={!canSave}
            accessibilityRole="button"
            style={[styles.button, styles.primary, !canSave && styles.disabled]}
          >
            <Text style={styles.primaryText}>Enregistrer</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  if (inline) return <View style={StyleSheet.absoluteFill}>{content}</View>;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  card: {
    width: '100%',
    maxWidth: 320,
    padding: 16,
    borderRadius: 16,
    backgroundColor: Colors.background,
  },
  title: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  input: {
    marginTop: 12,
    height: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  actions: { marginTop: 16, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  button: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary },
  primary: { backgroundColor: Colors.primary },
  primaryText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  disabled: { opacity: 0.45 },
});
