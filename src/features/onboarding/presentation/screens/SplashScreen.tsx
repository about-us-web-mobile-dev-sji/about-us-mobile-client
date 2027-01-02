import { SafeAreaView } from 'react-native-safe-area-context';

import { useSplashViewModel } from '@/src/features/onboarding/presentation/view-models/use-splash.view-model';
import AppLogo from '@/src/shared/ui/AppLogo';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function SplashScreen() {
  useSplashViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <VStack className="flex-1 items-center justify-center px-6">
          <AppLogo width={64} />
          <Heading className="mt-7 text-[30px] font-bold tracking-tight text-foreground">About-us</Heading>
          <Text className="mt-2.5 text-center text-sm text-muted-foreground">Vos documents. Des réponses fiables.</Text>
        </VStack>
      </SafeAreaView>
    </Box>
  );
}
