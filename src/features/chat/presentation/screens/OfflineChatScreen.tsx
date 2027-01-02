import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import ChatHeader from '@/src/features/chat/presentation/components/ChatHeader';
import DrawerMenu from '@/src/features/chat/presentation/components/DrawerMenu';
import { useDrawerVisibility } from '@/src/features/chat/presentation/hooks/use-drawer-visibility';
import EmptyState from '@/src/shared/ui/EmptyState';
import { Box } from '@/src/shared/ui/gluestack/box';

export default function OfflineChatScreen() {
  const router = useRouter();
  const drawer = useDrawerVisibility();
  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ChatHeader title="Mode hors ligne" onMenuPress={drawer.open} onNewChatPress={() => router.replace('/new-chat')} />
        <EmptyState
          icon="cloud-offline-outline"
          title="Mode hors ligne indisponible"
          description="Les conversations hors ligne et les documents téléchargés ne sont pas encore pris en charge."
          actionLabel="Démarrer un chat en ligne"
          onAction={() => router.replace('/new-chat')}
        />
        <DrawerMenu visible={drawer.visible} onClose={drawer.close} />
      </SafeAreaView>
    </Box>
  );
}
