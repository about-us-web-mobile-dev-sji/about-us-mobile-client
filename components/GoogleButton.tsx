import { useThemedStyles } from '@/services/theme';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  label: string;
  onPress: () => void;
};

export default function GoogleButton({
  label, onPress 
}: Props) {
  useThemedStyles(styles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Image
        source={require('@/assets/images/google-g.png')}
        style={styles.icon}
        contentFit="contain"
      />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 19,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    shadowColor: '#1B2133',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  pressed: { opacity: 0.7 },
  icon: { width: 20, height: 20 },
  label: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
});