import type { ComponentProps, ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { Pressable } from '@/src/shared/ui/gluestack/pressable';

type Props = Omit<ComponentProps<typeof Pressable>, 'children' | 'style'> & {
  children: ReactNode;
  /** Diamètre de la zone tactile. */
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Bouton rond qui ne contient qu'une icône. */
export default function IconButton({ children, size = 44, style, className, ...props }: Props) {
  return (
    <Pressable
      {...props}
      className={`items-center justify-center rounded-full data-[active=true]:bg-primary/15 ${className ?? ''}`}
      style={[style, { width: size, height: size }]}
    >
      {children}
    </Pressable>
  );
}
