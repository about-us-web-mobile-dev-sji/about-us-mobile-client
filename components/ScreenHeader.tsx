import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import IconButton from '@/components/IconButton';
import { Colors } from '@/constants/colors';

type Props = {
  title: string;
  onBack: () => void;
};

export default function ScreenHeader({ title, onBack }: Props) {
  return (
    <View style={styles.container}>
      <IconButton
        onPress={onBack}
        size={44}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel="Retour"
      >
        <Ionicons name="chevron-back" size={24} color={Colors.textPrimary} />
      </IconButton>
      <Text style={styles.title} numberOfLines={1}>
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
    color: Colors.textPrimary,
  },
});