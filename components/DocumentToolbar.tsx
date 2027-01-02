import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  label: string;
  onEditPress?: () => void;
  onDownloadPress?: () => void;
  onMorePress?: () => void;
};

export default function DocumentToolbar({
  label,
  onEditPress,
  onDownloadPress,
  onMorePress,
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.container}>
      <Ionicons name="document-text-outline" size={22} color={Colors.textPrimary} />
      <Text style={styles.label}>{label}</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onEditPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Modifier"
        >
          <Ionicons name="create-outline" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Pressable
          onPress={onDownloadPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Télécharger"
        >
          <Ionicons name="download-outline" size={22} color={Colors.textPrimary} />
        </Pressable>
        <Pressable
          onPress={onMorePress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Plus d’options"
        >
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