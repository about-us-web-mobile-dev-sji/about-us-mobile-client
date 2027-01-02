import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';
import { useDrawerVisibility } from '@/src/features/chat/presentation/hooks/use-drawer-visibility';

export default function OfflineChatScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const drawer = useDrawerVisibility();

  return (
    <SafeAreaView style={styles.container}>
      <ChatHeader
        title="Mode hors ligne"
        onMenuPress={drawer.open}
        onNewChatPress={() => router.replace('/new-chat')}
      />

      <View style={styles.empty}>
        <View style={styles.icon}>
          <Ionicons name="cloud-offline-outline" size={30} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Mode hors ligne indisponible</Text>
        <Text style={styles.description}>
          Les conversations hors ligne et les documents téléchargés ne sont pas encore pris en charge.
        </Text>
        <Pressable
          onPress={() => router.replace('/new-chat')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Démarrer un chat en ligne</Text>
        </Pressable>
      </View>

      <DrawerMenu visible={drawer.visible} onClose={drawer.close} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  icon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: Colors.tint,
  },
  title: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: Colors.primary,
  },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
});
