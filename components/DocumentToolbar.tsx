import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = { label: string };

export default function DocumentToolbar({ label }: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name="document-text-outline" size={22} color={Colors.textPrimary} />
      <Text style={styles.label}>{label}</Text>

      <View style={styles.actions}>
        <Pressable hitSlop={8} accessibilityLabel="Modifier">
          <Ionicons name="create-outline" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Pressable hitSlop={8} accessibilityLabel="Télécharger">
          <Ionicons name="download-outline" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Pressable hitSlop={8} accessibilityLabel="Plus d’options">
          <Ionicons name="ellipsis-horizontal" size={18} color={Colors.muted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: Colors.background,
  },
  label: {
    marginLeft: 14,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  actions: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 26,
  },
});