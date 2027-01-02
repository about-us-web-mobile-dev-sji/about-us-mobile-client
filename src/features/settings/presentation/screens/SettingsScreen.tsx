import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { getCurrentUser, signOut } from '@/src/core/api/authenticated-request';
import {
  DEFAULT_PREFERENCES,
  getPreferences,
  savePreferences,
  type AppPreferences,
} from '@/src/features/settings/infrastructure/preferences.storage';
import { useLanguage } from '@/src/core/i18n/language';
import { useTheme } from '@/src/core/theme/theme';

type UserProfile = Awaited<ReturnType<typeof getCurrentUser>>['user'];
// Appearance and language are handled by ThemeProvider / LanguageProvider (/settings/appearance).
type PreferenceKey = 'answerStyle';
type PreferenceOption = AppPreferences[PreferenceKey];

type SettingPicker = {
  title: string;
  description: string;
  key: PreferenceKey;
  options: PreferenceOption[];
};

const PICKERS: Record<PreferenceKey, Omit<SettingPicker, 'key'>> = {
  answerStyle: {
    title: 'Réponses de l’assistant',
    description: 'Enregistré sur cet appareil. Ce choix ne modifie pas encore les réponses du service.',
    options: ['Concis', 'Équilibré', 'Détaillé'],
  },
};

export default function SettingsScreen() {
  const router = useRouter();
  const { preference: themePreference, colors } = useTheme();
  const { language, t } = useLanguage();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [picker, setPicker] = useState<SettingPicker | null>(null);
  const [info, setInfo] = useState<{ title: string; message: string } | null>(null);
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((response) => {
        if (active) setUser(response.user);
      })
      .catch((cause: unknown) => {
        if (active) {
          setProfileError(
            cause instanceof Error ? cause.message : 'Impossible de charger le compte.',
          );
        }
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });

    getPreferences()
      .then((value) => {
        if (active) setPreferences(value);
      })
      .catch((cause: unknown) => {
        if (active) {
          Alert.alert(
            'Préférences indisponibles',
            cause instanceof Error ? cause.message : 'Impossible de lire les préférences locales.',
          );
        }
      })
      .finally(() => {
        if (active) setPreferencesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: AppPreferences) => {
    setSaving(true);
    try {
      await savePreferences(next);
      setPreferences(next);
    } catch (cause) {
      Alert.alert(
        'Enregistrement impossible',
        cause instanceof Error ? cause.message : 'La préférence n’a pas pu être enregistrée.',
      );
    } finally {
      setSaving(false);
    }
  };

  const openPicker = (key: PreferenceKey) => {
    setPicker({ key, ...PICKERS[key] });
  };

  const selectOption = (option: PreferenceOption) => {
    if (!picker) return;
    const next = { ...preferences, [picker.key]: option };
    void persist(next);
    setPicker(null);
  };

  const onLogout = async () => {
    setLogoutVisible(false);
    try {
      await signOut();
    } catch (cause) {
      Alert.alert(
        'Déconnexion du serveur impossible',
        cause instanceof Error ? cause.message : 'La session locale a été supprimée.',
      );
    }
    router.replace('/login');
  };

  const userRole = user?.globalRole
    ? user.globalRole.toLowerCase().replace(/_/g, ' ')
    : 'Compte connecté';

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
            school={userRole}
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
            onPress={() =>
              setInfo({
                title: 'Compte Google',
                message: user
                  ? `${user.email}\nRôle : ${userRole}`
                  : profileError ?? 'Aucune session active.',
              })
            }
          />
          <SettingsRow
            icon="phone-portrait-outline"
            label="Session de cet appareil"
            value={user ? 'Active' : 'Indisponible'}
            onPress={() =>
              setInfo({
                title: 'Session',
                message: user
                  ? 'Cet appareil est connecté au compte affiché ci-dessus.'
                  : 'Reconnectez-vous pour rétablir votre session.',
              })
            }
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
            value={preferences.answerStyle}
            onPress={() => openPicker('answerStyle')}
          />
          <Text style={styles.note}>
            {preferencesLoading || saving
              ? 'Chargement des préférences…'
              : 'Préférences enregistrées uniquement sur cet appareil.'}
          </Text>
          <SettingsRow
            icon="notifications-outline"
            label="Notifications push"
            value="Non configurées"
            onPress={() =>
              setInfo({
                title: 'Notifications push',
                message: 'Les notifications push ne sont pas encore connectées à cette application.',
              })
            }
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
            onPress={() =>
              setInfo({
                title: 'Téléchargements hors ligne',
                message: 'Le téléchargement local des documents n’est pas encore implémenté.',
              })
            }
          />
        </SettingsSection>

        <SettingsSection title={t('settings.privacy.title')}>
          <SettingsRow
            icon="lock-closed-outline"
            label="Historique des conversations"
            value="Non synchronisé"
            onPress={() =>
              setInfo({
                title: 'Historique',
                message: 'Le backend ne propose pas encore d’API pour enregistrer ou récupérer l’historique des conversations.',
              })
            }
          />
        </SettingsSection>

        <SettingsSection title={t('settings.session.title')}>
          <Pressable
            onPress={() => setLogoutVisible(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logoutRow, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
            <Text style={styles.logoutLabel}>Se déconnecter</Text>
          </Pressable>
        </SettingsSection>
      </ScrollView>

      <BottomSheet
        visible={picker !== null}
        title={picker?.title ?? ''}
        onClose={() => setPicker(null)}
      >
        {picker ? (
          <View style={styles.sheetContent}>
            <Text style={styles.sheetDescription}>{picker.description}</Text>
            {picker.options.map((option) => {
              const selected = preferences[picker.key] === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => selectOption(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    pressed && styles.pressed,
                  ]}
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
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={info !== null}
        title={info?.title ?? ''}
        onClose={() => setInfo(null)}
      >
        <Text style={styles.infoMessage}>{info?.message}</Text>
      </BottomSheet>

      <BottomSheet
        visible={logoutVisible}
        title="Se déconnecter ?"
        onClose={() => setLogoutVisible(false)}
      >
        <View style={styles.logoutSheet}>
          <Text style={styles.sheetDescription}>
            Vous devrez vous reconnecter avec votre compte Google pour accéder à nouveau aux services.
          </Text>
          <Pressable
            onPress={() => void onLogout()}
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
