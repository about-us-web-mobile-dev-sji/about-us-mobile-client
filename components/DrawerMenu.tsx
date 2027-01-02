import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { SlideInLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/components/AppLogo';
import { Colors } from '@/constants/colors';
import { HISTORY_ITEMS } from '@/constants/mockData';

type Props = {
  visible: boolean;
  onClose: () => void;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type DrawerRoute =
  | '/search'
  | '/saved'
  | '/documents'
  | '/offline-chat'
  | '/settings';

export default function DrawerMenu({
  visible, onClose 
}: Props) {
  useThemedStyles(styles);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(width * 0.84, 340);

  const go = (target: DrawerRoute) => {
    onClose();
    router.push(target);
  };

  const navItems: { icon: IconName; label: string; route: DrawerRoute }[] = [
    { icon: 'search-outline', label: 'Recherche', route: '/search' },
    { icon: 'bookmark-outline', label: 'Réponses enregistrées', route: '/saved' },
    { icon: 'document-text-outline', label: 'Documents', route: '/documents' },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Fermer le menu"
        />

        <Animated.View
          entering={SlideInLeft.duration(250)}
          style={[styles.drawer, { width: drawerWidth }]}
        >
          <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <View style={styles.topBar}>
              <AppLogo width={38} />
              <Text style={styles.brand}>About-us</Text>
              <Pressable
                onPress={onClose}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel="Fermer"
              >
                <Ionicons name="close" size={26} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.newChatWrap}>
              <Pressable
                onPress={() => {
                  onClose();
                  router.replace('/new-chat');
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.newChatBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={20} color={Colors.primary} />
                <Text style={styles.newChatLabel}>Nouveau chat</Text>
              </Pressable>
            </View>

            <View>
              {navItems.map((item) => (
                <Pressable
                  key={item.route}
                  onPress={() => go(item.route)}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Ionicons name={item.icon} size={22} color={Colors.textPrimary} />
                  <Text style={styles.rowLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Historique</Text>

            <ScrollView style={styles.history} contentContainerStyle={styles.historyContent}>
              {HISTORY_ITEMS.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    onClose();
                    router.push({
                      pathname: '/chat',
                      params: { question: item.question },
                    });
                  }}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.historyRow, pressed && styles.pressed]}
                >
                  <Ionicons name="chatbubble-outline" size={18} color={Colors.textSecondary} />
                  <View style={styles.historyText}>
                    <Text style={styles.historyTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.historyTime}>{item.time}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.bottomBar}>
              <View style={styles.divider} />
              <Pressable
                onPress={() => go('/offline-chat')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Ionicons name="cloud-offline-outline" size={22} color={Colors.textPrimary} />
                <Text style={styles.rowLabel}>Mode hors ligne</Text>
              </Pressable>
              <Pressable
                onPress={() => go('/settings')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <Ionicons name="settings-outline" size={22} color={Colors.textPrimary} />
                <Text style={styles.rowLabel}>Paramètres</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    height: '100%',
    backgroundColor: Colors.background,
  },
  safe: { flex: 1 },
  topBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  brand: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  newChatWrap: { paddingHorizontal: 16, paddingVertical: 8 },
  newChatBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.sourceBorder,
    backgroundColor: Colors.inputBackground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newChatLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  pressed: { opacity: 0.6 },
  row: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  rowLabel: {
    marginLeft: 14,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    marginTop: 8,
    backgroundColor: Colors.border,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  history: { flex: 1 },
  historyContent: { paddingBottom: 8 },
  historyRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  historyText: { flex: 1 },
  historyTitle: {
    fontSize: 15,
    color: Colors.textPrimary,
  },
  historyTime: {
    marginTop: 2,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  bottomBar: {
    paddingBottom: 4,
  },
});
