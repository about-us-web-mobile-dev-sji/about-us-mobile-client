import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import EmptyState from '@/src/shared/ui/EmptyState';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';

export default function SavedScreen() {
  const router = useRouter();
  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="Réponses enregistrées" onBack={() => router.back()} />
        <EmptyState
          icon="bookmark-outline"
          title="Aucune réponse enregistrée"
          description="La sauvegarde des réponses n’est pas encore prise en charge par le serveur."
          actionLabel="Poser une question"
          onAction={() => router.replace('/new-chat')}
        />
      </SafeAreaView>
    </Box>
  );
}
