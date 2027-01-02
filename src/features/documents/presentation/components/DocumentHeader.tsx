import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  title: string;
  subtitle: string;
  onBack: () => void;
  onSearch?: () => void;
};

export default function DocumentHeader({
  title, subtitle, onBack, onSearch 
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.container}>
      <IconButton
        onPress={onBack}
        size={44}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
      </IconButton>

      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
      </View>

      <IconButton
        onPress={onSearch}
        size={44}
        style={[
          styles.searchButton,
          !onSearch && styles.disabledButton,
        ]}
        disabled={!onSearch}
        accessibilityState={{ disabled: !onSearch }}
        accessibilityRole="button"
        accessibilityLabel="Rechercher dans le document"
      >
        <Ionicons name="search-outline" size={24} color={Colors.textPrimary} />
      </IconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: Colors.background,
  },
  titles: { flex: 1, minWidth: 0, marginLeft: 16 },
  backButton: { marginHorizontal: -10 },
  searchButton: { marginHorizontal: -10 },
  disabledButton: { opacity: 0.45 },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    marginTop: 1,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});