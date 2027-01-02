import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import ProfileCard from '@/src/features/settings/presentation/components/ProfileCard';
import Pressable from '@/src/shared/ui/InteractivePressable';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import SettingsRow from '@/src/features/settings/presentation/components/SettingsRow';
import SettingsSection from '@/src/features/settings/presentation/components/SettingsSection';
import { Colors } from '@/src/core/theme/colors';
import { useAccountViewModel } from '@/src/features/settings/presentation/view-models/use-account.view-model';
import { usePreferencesViewModel } from '@/src/features/settings/presentation/view-models/use-preferences.view-model';
import { useSettingsSheetsViewModel } from '@/src/features/settings/presentation/view-models/use-settings-sheets.view-model';
import { useLanguage } from '@/src/core/i18n/language';
import { useTheme } from '@/src/core/theme/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const { preference: themePreference, colors } = useTheme();
  const { language, t } = useLanguage();
  const account = useAccountViewModel();
  const { user, loading: profileLoading, error: profileError } = account;
  const preferences = usePreferencesViewModel();
  const sheets = useSettingsSheetsViewModel(account);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('settings.title')} onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        {profileLoading ? (
          <ActivityIndicator style={styles.profileLoading} color={Colors.primary} />
        ) : user ? (
          <ProfileCard
            name={user.email}
            email="Compte Google"
            school={account.role}
          />
        ) : (
          <Pressable
            onPress={() => router.replace('/login')}
            style={styles.profileError}
            accessibilityRole="button"
          >
            <Text style={styles.errorText}>
              {profileError ?? 'Session non disponible. Reconnectez-vous.'}
            </Text>
            <Text style={styles.retry}>Se reconnecter</Text>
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
          <Text style={styles.note}>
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
            style={({ pressed }) => [styles.logoutRow, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
            <Text style={styles.logoutLabel}>Se déconnecter</Text>
          </Pressable>
        </SettingsSection>
      </ScrollView>

      <BottomSheet
        visible={preferences.pickerVisible}
        title="Réponses de l’assistant"
        onClose={preferences.closeAnswerStylePicker}
      >
        <View style={styles.sheetContent}>
          <Text style={styles.sheetDescription}>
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
                style={({ pressed }) => [styles.optionRow, pressed && styles.pressed]}
              >
                <Text style={styles.optionLabel}>{option}</Text>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={selected ? Colors.primary : Colors.muted}
                />
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>

      <BottomSheet
        visible={sheets.info !== null}
        title={sheets.info?.title ?? ''}
        onClose={sheets.hideInfo}
      >
        <Text style={styles.infoMessage}>{sheets.info?.message}</Text>
      </BottomSheet>

      <BottomSheet
        visible={sheets.logoutVisible}
        title="Se déconnecter ?"
        onClose={sheets.cancelLogout}
      >
        <View style={styles.logoutSheet}>
          <Text style={styles.sheetDescription}>
            Vous devrez vous reconnecter avec votre compte Google pour accéder à nouveau aux services.
          </Text>
          <Pressable
            onPress={sheets.confirmLogout}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.confirmLogout,
              pressed && styles.logoutPressed,
            ]}
          >
            <Text style={styles.confirmLogoutText}>Se déconnecter</Text>
          </Pressable>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  profileLoading: { marginVertical: 28 },
  profileError: { marginHorizontal: 16, marginVertical: 22 },
  errorText: { fontSize: 14, color: Colors.danger },
  retry: { marginTop: 8, fontWeight: '600', color: Colors.primary },
  note: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  logoutRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  logoutLabel: {
    marginLeft: 14,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.danger,
  },
  sheetContent: { paddingHorizontal: 16, paddingBottom: 12 },
  sheetDescription: {
    paddingBottom: 12,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  optionRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  optionLabel: { fontSize: 16, color: Colors.textPrimary },
  infoMessage: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  logoutSheet: { paddingHorizontal: 16, paddingBottom: 16 },
  confirmLogout: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Colors.danger,
  },
  logoutPressed: { opacity: 0.8 },
  confirmLogoutText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
});
