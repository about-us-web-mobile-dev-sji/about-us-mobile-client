import { useCallback, useRef, type ComponentRef } from 'react';
import type { View } from 'react-native';

import type { ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';

/**
 * Rectangle à l'écran d'un élément, pour ancrer un menu sur lui (la bulle d'un
 * message) plutôt qu'au point touché.
 */
export function useElementAnchor() {
  const ref = useRef<ComponentRef<typeof View>>(null);

  const measure = useCallback((onMeasured: (anchor: ContextMenuAnchor) => void) => {
    ref.current?.measureInWindow((x, y, width, height) => onMeasured({ x, y, width, height }));
  }, []);

  return { ref, measure };
}
