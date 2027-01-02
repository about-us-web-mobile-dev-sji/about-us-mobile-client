import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Dimensions, Modal, Platform, StyleSheet } from 'react-native';

import { useTheme } from '@/src/core/theme/theme';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

export type ContextMenuAnchor = { x: number; y: number; width: number; height: number };

export type ContextMenuItem = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  danger?: boolean;
  onPress: () => void;
};

type Props = {
  visible: boolean;
  anchor: ContextMenuAnchor | null;
  header?: string;
  items: ContextMenuItem[];
  onClose: () => void;
};

const MENU_WIDTH = 190;
const ROW_HEIGHT = 40;
const EDGE = 8;
const HEADER_HEIGHT = 32;

/** Menu contextuel placé sous (ou au-dessus de) l'élément appuyé. */
export default function ContextMenu({ visible, anchor, header, items, onClose }: Props) {
  const { colors } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.95));

  const shouldShow = Boolean(visible && anchor);
  // Monte le menu dès le rendu où il doit s'afficher (ajustement d'état pendant le rendu,
  // plutôt qu'un setState dans l'effet) ; le démontage attend la fin de l'animation.
  if (shouldShow && !mounted) setMounted(true);

  useEffect(() => {
    if (shouldShow) {
      opacity.setValue(0);
      scale.setValue(0.95);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(scale, { toValue: 1, duration: 150, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    } else if (mounted) {
      Animated.timing(opacity, { toValue: 0, duration: 120, useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [shouldShow, anchor, mounted, opacity, scale]);

  if (!mounted || !anchor) return null;

  const window = Dimensions.get('window');
  const menuHeight = (header ? HEADER_HEIGHT : 0) + items.length * ROW_HEIGHT + 8;
  const spaceBelow = window.height - (anchor.y + anchor.height);
  const top =
    spaceBelow >= menuHeight + EDGE
      ? anchor.y + anchor.height + 6
      : Math.max(EDGE, anchor.y - menuHeight - 6);
  let left = anchor.x + anchor.width - MENU_WIDTH;
  if (left < EDGE) left = EDGE;
  if (left + MENU_WIDTH > window.width - EDGE) left = window.width - EDGE - MENU_WIDTH;

  const content = (
    <Box className="absolute inset-0" pointerEvents="box-none">
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: opacity.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] }) }]}
      />
      <Pressable className="absolute inset-0" onPress={onClose} accessibilityLabel="Fermer le menu" />
      <Animated.View style={[styles.shadow, { top, left, width: MENU_WIDTH, opacity, transform: [{ scale }] }]}>
        <Box className="overflow-hidden rounded-[14px] bg-background py-1">
          {header ? (
            <Text className="px-3 pb-1.5 pt-2.5 text-[11px] text-muted-foreground" numberOfLines={1}>
              {header}
            </Text>
          ) : null}
          {items.map((item, index) => (
            <Box key={item.label}>
              {index > 0 ? <Divider className="ml-3 bg-border" /> : null}
              <Pressable
                onPress={() => {
                  onClose();
                  setTimeout(item.onPress, 0);
                }}
                accessibilityRole="button"
                className="h-10 flex-row items-center gap-2.5 px-3 data-[active=true]:bg-card"
              >
                <Ionicons
                  name={item.icon}
                  size={17}
                  color={item.danger ? colors.danger : colors.textMuted}
                  style={styles.icon}
                />
                <Text className={`text-sm ${item.danger ? 'text-destructive' : 'text-foreground'}`}>{item.label}</Text>
              </Pressable>
            </Box>
          ))}
        </Box>
      </Animated.View>
    </Box>
  );

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#000' },
  shadow: {
    position: 'absolute',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  icon: { width: 20, textAlign: 'center' },
});
