import type { ComponentProps } from 'react';
import {
  Pressable as NativePressable,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = ComponentProps<typeof NativePressable> & {
  feedback?: boolean;
};

const PRESS_FEEDBACK: StyleProp<ViewStyle> = {
  opacity: 0.78,
  transform: [{ scale: 0.98 }],
};

const RIPPLE_CLIP: StyleProp<ViewStyle> = { overflow: 'hidden' };

export default function InteractivePressable({
  style,
  feedback = true,
  android_ripple,
  ...props
}: Props) {
  return (
    <NativePressable
      {...props}
      android_ripple={
        android_ripple ??
        (feedback ? { color: 'rgba(0, 80, 230, 0.16)', borderless: false } : undefined)
      }
      style={(state: PressableStateCallbackType) => [
        typeof style === 'function' ? style(state) : style,
        feedback ? RIPPLE_CLIP : undefined,
        feedback && state.pressed ? PRESS_FEEDBACK : undefined,
      ]}
    />
  );
}
