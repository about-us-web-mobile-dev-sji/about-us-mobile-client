import { useTheme } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';

type Props = {
  title: string;
  onBack: () => void;
  backAccessibilityLabel?: string;
};

export default function ScreenHeader({
  title,
  onBack,
  backAccessibilityLabel = 'Retour',
}: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <IconButton
        onPress={onBack}
        size={44}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel={backAccessibilityLabel}
      >
        <Ionicons name="chevron-back" size={24} color={colors.text} />
      </IconButton>
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 56,
  },
  back: {
    position: 'absolute',
    left: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
});