import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  title?: string;
  onMenuPress?: () => void;
  onNewChatPress?: () => void;
};

export default function ChatHeader({
  title = 'About-us',
  onMenuPress,
  onNewChatPress,
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onMenuPress}
        hitSlop={12}
        style={styles.side}
        accessibilityRole="button"
        accessibilityLabel="Ouvrir le menu"
      >
        <View style={styles.bar} />
        <View style={[styles.bar, styles.barSpacing]} />
      </Pressable>

      <Text style={styles.title}>{title}</Text>

      <Pressable
        onPress={onNewChatPress}
        hitSlop={12}
        style={[styles.side, styles.right]}
        accessibilityRole="button"
        accessibilityLabel="Nouveau chat"
      >
        <Ionicons name="create-outline" size={24} color={Colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  side: { width: 40, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
  bar: {
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.textPrimary,
  },
  barSpacing: { marginTop: 6 },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
});