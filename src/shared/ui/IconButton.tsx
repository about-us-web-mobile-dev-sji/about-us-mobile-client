import type { ComponentProps, ReactNode } from 'react';
import {
  Platform,
  Pressable as NativePressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = Omit<
  ComponentProps<typeof NativePressable>,
  'android_ripple' | 'children' | 'style'
> & {
  children: ReactNode;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

const RIPPLE_COLOR = 'rgba(0,80,230,0.14)';

export default function IconButton({
  children,
  size = 44,
  style,
  ...props
}: Props) {
  return (
    <NativePressable
      {...props}
      android_ripple={
        Platform.OS === 'android'
          ? {
              color: RIPPLE_COLOR,
              borderless: true,
              radius: size / 2,
              foreground: true,
            }
          : undefined
      }
      style={({ pressed }) => [
        style,
        styles.button,
        { width: size, height: size, borderRadius: size / 2 },
        Platform.OS !== 'android' && pressed ? styles.pressed : undefined,
      ]}
    >
      {children}
    </NativePressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: RIPPLE_COLOR },
});
