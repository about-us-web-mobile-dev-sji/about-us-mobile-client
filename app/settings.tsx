import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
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
          <SettingsRow icon="person-outline" label="Compte Google connecté" onPress={() => {}} />
          <SettingsRow icon="phone-portrait-outline" label="Sessions actives" onPress={() => {}} />
        </SettingsSection>

        <SettingsSection title="Préférences">
          <SettingsRow
            icon="sunny-outline"
            label="Apparence"
            value="Clair"
            onPress={() => router.push('/appearance')}
          />
          <SettingsRow icon="globe-outline" label="Langue" value="Français" onPress={() => {}} />
          <SettingsRow
            icon="sparkles-outline"
            label="Réponses de l’assistant"
            value="Équilibré"
            onPress={() => {}}
          />
          <SettingsRow icon="notifications-outline" label="Notifications" onPress={() => {}} />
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
});