import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProfileCard from '@/components/ProfileCard';
import ScreenHeader from '@/components/ScreenHeader';
import SettingsRow from '@/components/SettingsRow';
import SettingsSection from '@/components/SettingsSection';
import { useLanguage } from '@/services/language';
import { useTheme } from '@/services/theme';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { preference } = useTheme();
  const { language, t } = useLanguage();
  const [wifiOnly, setWifiOnly] = useState(true);
  const [keepHistory, setKeepHistory] = useState(true);
  const [answerStyle, setAnswerStyle] = useState('balanced');

  const onLogout = () => {
    Alert.alert(
      t('settings.session.logoutConfirm'),
      t('settings.session.logoutMessage'),
      [
        { text: t('settings.session.cancel'), style: 'cancel' },
        {
          text: t('settings.session.logout'),
          style: 'destructive',
          onPress: () => router.replace('/login'),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t('settings.title')} onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <ProfileCard
          name="Camille Martin"
          email="camille.martin@saintjean.edu"
          school={t('profile.school', { school: 'Saint Jean Ingénieur', role: t('profile.student') })}
        />

        <SettingsSection title={t('settings.account.title')} withDivider={false}>
          <SettingsRow
            icon="person-outline"
            label={t('settings.account.googleAccount')}
            onPress={() =>
              Alert.alert(
                t('settings.googleAccount.title'),
                'camille.martin@saintjean.edu\n' + t('profile.school', { school: 'Saint Jean Ingénieur', role: t('profile.student') }),
                [{ text: 'OK' }],
              )
            }
          />
          <SettingsRow
            icon="phone-portrait-outline"
            label={t('settings.account.activeSessions')}
            onPress={() =>
              Alert.alert(
                t('settings.sessions.title'),
                t('settings.sessions.count', { count: 1 }) + ' :\n• ' + t('settings.sessions.currentDevice'),
                [{ text: 'OK' }],
              )
            }
          />
        </SettingsSection>

        <SettingsSection title={t('settings.preferences.title')}>
          <SettingsRow
            icon="sunny-outline"
            label={t('settings.preferences.appearance')}
            value={t(`settings.themeValue.${preference}`)}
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
            label={t('settings.preferences.assistantResponses')}
            value={t(`settings.answerStyle.${answerStyle}`)}
            onPress={() =>
              Alert.alert(t('settings.answerStyle.title'), undefined, [
                { text: t('settings.answerStyle.concise'), onPress: () => setAnswerStyle('concise') },
                { text: t('settings.answerStyle.balanced'), onPress: () => setAnswerStyle('balanced') },
                { text: t('settings.answerStyle.detailed'), onPress: () => setAnswerStyle('detailed') },
                { text: t('settings.session.cancel'), style: 'cancel' },
              ])
            }
          />
          <SettingsRow
            icon="notifications-outline"
            label={t('settings.preferences.notifications')}
            onPress={() =>
              Alert.alert(t('settings.notifications.title'), t('settings.notifications.message'), [
                { text: t('settings.notifications.enable'), onPress: () => Alert.alert(t('settings.notifications.enabled')) },
                { text: t('settings.notifications.disable'), onPress: () => Alert.alert(t('settings.notifications.disabled')) },
                { text: t('settings.session.cancel'), style: 'cancel' },
              ])
            }
          />
        </SettingsSection>

        <SettingsSection title={t('settings.offline.title')}>
          <SettingsRow
            icon="download-outline"
            label={t('settings.offline.downloads')}
            onPress={() => router.push('/downloads')}
          />
          <SettingsRow
            icon="wifi-outline"
            label={t('settings.offline.wifiOnly')}
            switchValue={wifiOnly}
            onSwitchChange={setWifiOnly}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.privacy.title')}>
          <SettingsRow
            icon="lock-closed-outline"
            label={t('settings.privacy.keepHistory')}
            switchValue={keepHistory}
            onSwitchChange={setKeepHistory}
          />
        </SettingsSection>

        <SettingsSection title={t('settings.session.title')}>
          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.logoutRow, 
              { backgroundColor: pressed ? colors.surface : colors.background }
            ]}
          >
            <Ionicons name="log-out-outline" size={22} color={colors.danger} />
            <Text style={[styles.logoutLabel, { color: colors.danger }]}>
              {t('settings.session.logout')}
            </Text>
          </Pressable>
        </SettingsSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 32 },
  logoutRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  logoutLabel: {
    marginLeft: 14,
    fontSize: 16,
    fontWeight: '500',
  },
});
