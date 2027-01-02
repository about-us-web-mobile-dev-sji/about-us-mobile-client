import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '@/src/shared/ui/EmptyState';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';

export default function DownloadsScreen() {
  const router = useRouter();
  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Téléchargements hors ligne" onBack={() => router.back()} />
        <EmptyState
          icon="cloud-download-outline"
          title="Aucun téléchargement"
          description="Les documents de la médiathèque sont consultables en ligne. Leur enregistrement sur cet appareil n’est pas encore disponible."
          actionLabel="Parcourir les documents"
          onAction={() => router.push('/documents')}
        />
      </SafeAreaView>
    </Box>
  );
}
