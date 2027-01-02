import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable as NativePressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '@/src/core/theme/colors';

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
  /** Render as an absolute overlay (inside an existing Modal) instead of its own Modal. */
  inline?: boolean;
};

const MENU_WIDTH = 190;
const ROW_HEIGHT = 40;
const RADIUS = 14;
const EDGE = 8;
const HEADER_HEIGHT = 32;

export default function ContextMenu({ visible, anchor, header, items, onClose, inline = false }: Props) {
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
    <View style={styles.overlay} pointerEvents="box-none">
      <Animated.View
        pointerEvents="none"
        style={[styles.backdrop, { opacity: opacity.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] }) }]}
      />
      <NativePressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer le menu" />
      <Animated.View
        style={[
          styles.menuShadow,
          { top, left, opacity, transform: [{ scale }] },
        ]}
      >
        <View style={styles.menu}>
          {header ? <Text style={styles.header} numberOfLines={1}>{header}</Text> : null}
          {items.map((item, index) => (
            <View key={item.label}>
              {index > 0 ? <View style={styles.separator} /> : null}
              <NativePressable
                onPress={() => {
                  onClose();
                  setTimeout(item.onPress, 0);
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <Ionicons
                  name={item.icon}
                  size={17}
                  color={item.danger ? Colors.danger : Colors.textSecondary}
                  style={styles.icon}
                />
                <Text style={[styles.label, item.danger && styles.danger]}>{item.label}</Text>
              </NativePressable>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );

  if (inline) return content;

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000',
  },
  menuShadow: {
    position: 'absolute',
    width: MENU_WIDTH,
    borderRadius: RADIUS,
    backgroundColor: Colors.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  menu: {
    borderRadius: RADIUS,
    overflow: 'hidden',
    backgroundColor: Colors.background,
    paddingVertical: 4,
  },
  header: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  row: {
    height: ROW_HEIGHT,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: { width: 20, textAlign: 'center' },
  rowPressed: { backgroundColor: Colors.surface },
  label: { fontSize: 14, color: Colors.textPrimary },
  danger: { color: Colors.danger },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border, marginLeft: 12 },
});
