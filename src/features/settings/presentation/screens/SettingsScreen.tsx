import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLanguage } from '@/src/core/i18n/language';
import { useTheme } from '@/src/core/theme/theme';
import ProfileCard from '@/src/features/settings/presentation/components/ProfileCard';
import SettingsRow from '@/src/features/settings/presentation/components/SettingsRow';
import SettingsSection from '@/src/features/settings/presentation/components/SettingsSection';
import { useAccountViewModel } from '@/src/features/settings/presentation/view-models/use-account.view-model';
import { usePreferencesViewModel } from '@/src/features/settings/presentation/view-models/use-preferences.view-model';
import { useSettingsSheetsViewModel } from '@/src/features/settings/presentation/view-models/use-settings-sheets.view-model';
import BottomSheet from '@/src/shared/ui/BottomSheet';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Spinner } from '@/src/shared/ui/gluestack/spinner';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

export default function SettingsScreen() {
  const router = useRouter();
  const { preference: themePreference, colors } = useTheme();
  const { language, t } = useLanguage();
  const account = useAccountViewModel();
  const { user, loading: profileLoading, error: profileError } = account;
  const preferences = usePreferencesViewModel();
  const sheets = useSettingsSheetsViewModel(account);

  return (
    <Box className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title={t('settings.title')} onBack={() => router.back()} />

        <ScrollView contentContainerClassName="pb-8">
          {profileLoading ? (
            <Spinner className="my-7 text-primary" />
          ) : user ? (
            <ProfileCard
              name={user.email}
              email="Compte Google"
              school={account.role}
            />
          ) : (
            <Pressable
              onPress={() => router.replace('/login')}
              className="mx-4 my-[22px]"
              accessibilityRole="button"
            >
              <Text className="text-sm text-destructive">
                {profileError ?? 'Session non disponible. Reconnectez-vous.'}
              </Text>
              <Text className="mt-2 font-semibold text-primary">Se reconnecter</Text>
            </Pressable>
          )}

          <SettingsSection title={t('settings.account.title')} withDivider={false}>
            <SettingsRow
              icon="person-outline"
              label="Compte Google connecté"
              value={user?.email ? 'Connecté' : undefined}
              onPress={() => sheets.showInfo('account')}
            />
            <SettingsRow
              icon="phone-portrait-outline"
              label="Session de cet appareil"
              value={user ? 'Active' : 'Indisponible'}
              onPress={() => sheets.showInfo('session')}
            />
          </SettingsSection>

          <SettingsSection title={t('settings.preferences.title')}>
            <SettingsRow
              icon="sunny-outline"
              label={t('settings.preferences.appearance')}
              value={t(`settings.themeValue.${themePreference}`)}
              onPress={() => router.push('/settings/appearance')}
            />
            <SettingsRow
              icon="globe-outline"
              label={t('settings.preferences.language')}
              value={t(`settings.languageValue.${language}`)}
              onPress={() => router.push('/settings/appearance')}
            />
            <SettingsRow
              icon="sparkles-outline"
              label="Réponses de l’assistant"
              value={preferences.preferences.answerStyle}
              onPress={preferences.openAnswerStylePicker}
            />
            <Text className="px-4 pb-2.5 pt-2 text-xs leading-[18px] text-muted-foreground">
              {preferences.busy
                ? 'Chargement des préférences…'
                : 'Préférences enregistrées uniquement sur cet appareil.'}
            </Text>
            <SettingsRow
              icon="notifications-outline"
              label="Notifications push"
              value="Non configurées"
              onPress={() => sheets.showInfo('notifications')}
            />
          </SettingsSection>

          <SettingsSection title={t('settings.offline.title')}>
            <SettingsRow
              icon="download-outline"
              label="Téléchargements et stockage"
              onPress={() => router.push('/downloads')}
            />
            <SettingsRow
              icon="wifi-outline"
              label="Téléchargement Wi-Fi uniquement"
              value="Indisponible"
              onPress={() => sheets.showInfo('offline')}
            />
          </SettingsSection>

          <SettingsSection title={t('settings.privacy.title')}>
            <SettingsRow
              icon="lock-closed-outline"
              label="Historique des conversations"
              value="Non synchronisé"
              onPress={() => sheets.showInfo('history')}
            />
          </SettingsSection>

          <SettingsSection title={t('settings.session.title')}>
            <Pressable
              onPress={sheets.askLogout}
              accessibilityRole="button"
              className="h-12 flex-row items-center px-4 data-[active=true]:bg-card"
            >
              <Ionicons name="log-out-outline" size={22} color={colors.danger} />
              <Text className="ml-3.5 text-base font-medium text-destructive">Se déconnecter</Text>
            </Pressable>
          </SettingsSection>
        </ScrollView>

        <BottomSheet
          visible={preferences.pickerVisible}
          title="Réponses de l’assistant"
          onClose={preferences.closeAnswerStylePicker}
        >
          <VStack className="px-4 pb-3">
            <Text className="pb-3 text-sm leading-5 text-muted-foreground">
              Enregistré sur cet appareil. Ce choix ne modifie pas encore les réponses du service.
            </Text>
            {preferences.answerStyles.map((option) => {
              const selected = preferences.preferences.answerStyle === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => void preferences.selectAnswerStyle(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  className="min-h-[52px] flex-row items-center justify-between border-t border-border data-[active=true]:bg-card"
                >
                  <Text className="text-base text-foreground">{option}</Text>
                  <Ionicons
                    name={selected ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={selected ? colors.primary : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </VStack>
        </BottomSheet>

        <BottomSheet
          visible={sheets.info !== null}
          title={sheets.info?.title ?? ''}
          onClose={sheets.hideInfo}
        >
          <Text className="px-4 pb-6 text-[15px] leading-[22px] text-muted-foreground">{sheets.info?.message}</Text>
        </BottomSheet>

        <BottomSheet
          visible={sheets.logoutVisible}
          title="Se déconnecter ?"
          onClose={sheets.cancelLogout}
        >
          <VStack className="px-4 pb-4">
            <Text className="pb-3 text-sm leading-5 text-muted-foreground">
              Vous devrez vous reconnecter avec votre compte Google pour accéder à nouveau aux services.
            </Text>
            <Button variant="destructive" className="min-h-12 rounded-xl" onPress={sheets.confirmLogout}>
              <ButtonText className="text-base font-semibold text-white">Se déconnecter</ButtonText>
            </Button>
          </VStack>
        </BottomSheet>
      </SafeAreaView>
    </Box>
  );
}
