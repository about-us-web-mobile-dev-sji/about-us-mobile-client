import { useThemedStyles } from '@/services/theme';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import Pressable from '@/components/InteractivePressable';
import { Colors } from '@/constants/colors';

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export default function GoogleButton({ label, onPress, disabled = false }: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.shadow}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.button,
          disabled && styles.disabled,
          pressed && !disabled && styles.pressed,
        ]}
      >
        <Image
          source={require('@/assets/images/google-g.png')}
          style={styles.icon}
          contentFit="contain"
        />
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.background,
    shadowColor: '#1B2133',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  button: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.55 },
  icon: { width: 20, height: 20 },
  label: {
    marginLeft: 12,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
});