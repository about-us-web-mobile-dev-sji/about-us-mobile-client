import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';
import { Colors } from '@/src/core/theme/colors';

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
      <Text style={styles.label} numberOfLines={1} ellipsizeMode="tail">
        {label}
      </Text>

      <View style={styles.actions}>
        <IconButton
          onPress={onEditPress}
          size={44}
          style={[styles.button22, !onEditPress && styles.disabledButton]}
          disabled={!onEditPress}
          accessibilityRole="button"
          accessibilityLabel="Modifier"
        >
          <Ionicons name="create-outline" size={22} color={Colors.textPrimary} />
        </IconButton>
        <IconButton
          onPress={onDownloadPress}
          size={44}
          style={[styles.button22, !onDownloadPress && styles.disabledButton]}
          disabled={!onDownloadPress}
          accessibilityRole="button"
          accessibilityLabel="Télécharger"
        >
          <Ionicons name="download-outline" size={22} color={Colors.textPrimary} />
        </IconButton>
        <IconButton
          onPress={onMorePress}
          size={44}
          style={[styles.button18, !onMorePress && styles.disabledButton]}
          disabled={!onMorePress}
          accessibilityRole="button"
          accessibilityLabel="Plus d’options"
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={Colors.muted} />
        </IconButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: Colors.background,
  },
  label: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 24,
  },
  button22: { marginLeft: -12, marginRight: -10 },
  button18: { marginLeft: -12, marginRight: -10 },
  disabledButton: { opacity: 0.45 },
});