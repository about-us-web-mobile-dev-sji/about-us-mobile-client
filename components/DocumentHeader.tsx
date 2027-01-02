import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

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
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Ionicons name="chevron-back" size={28} color={Colors.textPrimary} />
      </Pressable>

      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <Pressable
        onPress={onSearch}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Rechercher dans le document"
      >
        <Ionicons name="search-outline" size={24} color={Colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: Colors.background,
  },
  titles: { flex: 1, marginLeft: 12 },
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