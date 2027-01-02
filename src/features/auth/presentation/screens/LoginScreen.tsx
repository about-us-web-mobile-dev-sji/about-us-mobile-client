import { useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GoogleButton from '@/src/features/auth/presentation/components/GoogleButton';
import { useLoginViewModel } from '@/src/features/auth/presentation/view-models/use-login.view-model';
import AppLogo from '@/src/shared/ui/AppLogo';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function LoginScreen() {
  const { height } = useWindowDimensions();
  const { googleConfigured, signingIn, signIn, explainMissingConfiguration } = useLoginViewModel();

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <VStack className="items-center px-6" style={{ marginTop: height * 0.17 }}>
          <AppLogo width={48} />
          <Heading className="mt-7 text-2xl font-bold text-foreground">About-us</Heading>
          <Text className="mt-1.5 text-center text-[15px] leading-[22px] text-muted-foreground">
            {'Les réponses de votre école,\nà partir de ses documents.'}
          </Text>
        </VStack>

        <VStack className="px-4" style={{ marginTop: height * 0.13 }}>
          {googleConfigured ? (
            <GoogleButton
              label={signingIn ? 'Connexion en cours…' : 'Se connecter avec Google'}
              onPress={signIn}
              disabled={signingIn}
            />
          ) : (
            <>
              <GoogleButton label="Connexion Google non configurée" onPress={explainMissingConfiguration} />
              <Text className="mt-2 text-center text-[13px] leading-[18px] text-destructive">
                Ajoutez l’identifiant OAuth Web dans .env. Sur iOS, ajoutez aussi l’identifiant iOS.
              </Text>
            </>
          )}
          <Text className="mt-3 text-center text-[13px] text-muted-foreground">Utilisez le compte Google de votre école</Text>
        </VStack>

        <Box className="flex-1" />

        <Text className="px-6 pb-10 text-center text-xs leading-[18px] text-muted-foreground">
          {'En continuant, vous acceptez les CGU\net la politique de confidentialité.'}
        </Text>
      </SafeAreaView>
    </Box>
  );
}
