import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProfileCard from '@/components/ProfileCard';
import ScreenHeader from '@/components/ScreenHeader';
import SettingsRow from '@/components/SettingsRow';
import SettingsSection from '@/components/SettingsSection';
import { Colors } from '@/constants/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const [wifiOnly, setWifiOnly] = useState(true);
  // Libellé provisoire : la maquette coupe cette ligne en bas de l'écran.
  const [keepHistory, setKeepHistory] = useState(true);
  const [appearance, setAppearance] = useState('Clair');
  const [language, setLanguage] = useState('Français');
  const [answerStyle, setAnswerStyle] = useState('Équilibré');

  const onLogout = () => {
    Alert.alert(
      'Se déconnecter ?',
      'Vous devrez vous reconnecter avec votre compte Google pour retrouver vos conversations.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se déconnecter',
          style: 'destructive',
          onPress: () => router.replace('/login'),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ScreenHeader title="Paramètres" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <ProfileCard
          name="Camille Martin"
          email="camille.martin@saintjean.edu"
          school="Saint Jean Ingénieur · Étudiant"
        />

        <SettingsSection title="Votre compte" withDivider={false}>
          <SettingsRow
            icon="person-outline"
            label="Compte Google connecté"
            onPress={() =>
              Alert.alert(
                'Compte Google connecté',
                'camille.martin@saintjean.edu\nSaint Jean Ingénieur · Étudiant',
                [{ text: 'OK' }],
              )
            }
          />
          <SettingsRow
            icon="phone-portrait-outline"
            label="Sessions actives"
            onPress={() =>
              Alert.alert(
                'Sessions actives',
                '1 session active :\n• Cet appareil — connecté maintenant',
                [{ text: 'OK' }],
              )
            }
          />
        </SettingsSection>

        <SettingsSection title="Préférences">
          <SettingsRow
            icon="sunny-outline"
            label="Apparence"
            value={appearance}
            onPress={() =>
              Alert.alert('Apparence', undefined, [
                { text: 'Clair', onPress: () => setAppearance('Clair') },
                { text: 'Sombre', onPress: () => setAppearance('Sombre') },
                { text: 'Système', onPress: () => setAppearance('Système') },
                { text: 'Annuler', style: 'cancel' },
              ])
            }
          />
          <SettingsRow
            icon="globe-outline"
            label="Langue"
            value={language}
            onPress={() =>
              Alert.alert('Langue', undefined, [
                { text: 'Français', onPress: () => setLanguage('Français') },
                { text: 'English', onPress: () => setLanguage('English') },
                { text: 'Annuler', style: 'cancel' },
              ])
            }
          />
          <SettingsRow
            icon="sparkles-outline"
            label="Réponses de l’assistant"
            value={answerStyle}
            onPress={() =>
              Alert.alert('Réponses de l’assistant', undefined, [
                { text: 'Concis', onPress: () => setAnswerStyle('Concis') },
                { text: 'Équilibré', onPress: () => setAnswerStyle('Équilibré') },
                { text: 'Détaillé', onPress: () => setAnswerStyle('Détaillé') },
                { text: 'Annuler', style: 'cancel' },
              ])
            }
          />
          <SettingsRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() =>
              Alert.alert('Notifications', 'Recevoir une alerte quand une réponse est prête.', [
                { text: 'Activer', onPress: () => Alert.alert('Notifications activées') },
                { text: 'Désactiver', onPress: () => Alert.alert('Notifications désactivées') },
                { text: 'Annuler', style: 'cancel' },
              ])
            }
          />
        </SettingsSection>

        <SettingsSection title="Hors ligne">
          <SettingsRow
            icon="download-outline"
            label="Téléchargements et stockage"
            onPress={() => router.push('/downloads')}
          />
          <SettingsRow
            icon="wifi-outline"
            label="Wi-Fi uniquement"
            switchValue={wifiOnly}
            onSwitchChange={setWifiOnly}
          />
        </SettingsSection>

        <SettingsSection title="Confidentialité">
          <SettingsRow
            icon="lock-closed-outline"
            label="Conserver l’historique"
            switchValue={keepHistory}
            onSwitchChange={setKeepHistory}
          />
        </SettingsSection>

        <SettingsSection title="Session">
          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logoutRow, pressed && styles.pressed]}
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.danger} />
            <Text style={styles.logoutLabel}>Se déconnecter</Text>
          </Pressable>
        </SettingsSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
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
});