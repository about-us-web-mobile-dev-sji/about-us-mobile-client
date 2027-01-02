import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import IconButton from '@/src/shared/ui/IconButton';
import { Colors } from '@/src/core/theme/colors';

type Props = {
  title?: string;
  onMenuPress?: () => void;
  onNewChatPress?: () => void;
  onMorePress?: (anchor: { x: number; y: number; width: number; height: number }) => void;
};

export default function ChatHeader({
  title = 'About-us',
  onMenuPress,
  onNewChatPress,
  onMorePress,
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.container}>
      <View style={[styles.side, onMorePress && styles.wideSide]}>
        <IconButton
          onPress={onMenuPress}
          size={44}
          style={styles.menuButton}
          disabled={!onMenuPress}
          accessibilityState={{ disabled: !onMenuPress }}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le menu"
        >
          <View style={styles.bar} />
          <View style={[styles.bar, styles.barSpacing]} />
        </IconButton>
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={[styles.side, styles.right, onMorePress && styles.wideSide]}>
        <IconButton
          onPress={onNewChatPress}
          size={44}
          style={[
            styles.newChatButton,
            !onNewChatPress && styles.disabledButton,
          ]}
          disabled={!onNewChatPress}
          accessibilityState={{ disabled: !onNewChatPress }}
          accessibilityRole="button"
          accessibilityLabel="Nouveau chat"
        >
          <Ionicons name="create-outline" size={24} color={Colors.textPrimary} />
        </IconButton>
        {onMorePress ? (
          <IconButton
            onPress={(event) => {
              const { pageX, pageY } = event.nativeEvent;
              onMorePress({ x: pageX - 22, y: pageY - 22, width: 44, height: 44 });
            }}
            size={44}
            style={styles.moreButton}
            accessibilityRole="button"
            accessibilityLabel="Options de la conversation"
          >
            <Ionicons name="ellipsis-horizontal" size={22} color={Colors.textPrimary} />
          </IconButton>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  side: { width: 40, justifyContent: 'center' },
  menuButton: { marginLeft: -13, marginRight: 9 },
  wideSide: { width: 80 },
  newChatButton: { marginRight: -4 },
  moreButton: { marginRight: -10 },
  disabledButton: { opacity: 0.45 },
  titleContainer: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  right: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.textPrimary,
  },
  barSpacing: { marginTop: 6 },
  title: {
    maxWidth: '90%',
    flexShrink: 1,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});