import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DownloadItem from '@/components/DownloadItem';
import ScreenHeader from '@/components/ScreenHeader';
import { Colors } from '@/constants/colors';

// Données mockées
const INITIAL_DOWNLOADS = [
  { id: '1', name: 'Règlement intérieur 2026', size: '1,2 Mo' },
  { id: '2', name: 'Procédure d’inscription', size: '860 Ko' },
  { id: '3', name: 'Consignes de sécurité du labo', size: '680 Ko' },
];

const USED_RATIO = 0.34;

export default function DownloadsScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [downloads, setDownloads] = useState(INITIAL_DOWNLOADS);
  const [lastSync, setLastSync] = useState('aujourd’hui, 9:32');

  const onSync = () => {
    const now = new Date();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setLastSync(`aujourd’hui, ${now.getHours()}:${minutes}`);
  };

  const onDeleteAll = () => {
    Alert.alert(
      'Supprimer les téléchargements ?',
      'Les documents ne seront plus disponibles hors ligne.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => setDownloads([]) },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Téléchargements hors ligne" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.used}>248 Mo utilisés sur cet appareil</Text>
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${USED_RATIO * 100}%` }]} />
        </View>
        <Text style={styles.caption}>Vos documents restent consultables sans réseau.</Text>

        <View style={styles.list}>
          {downloads.map((item, i) => (
            <DownloadItem
              key={item.id}
              name={item.name}
              size={item.size}
              showDivider={i < downloads.length}
              onPress={() => router.push('/document')}
              onMorePress={() =>
                Alert.alert(item.name, undefined, [
                  { text: 'Ouvrir', onPress: () => router.push('/document') },
                  {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: () =>
                      setDownloads((prev) => prev.filter((d) => d.id !== item.id)),
                  },
                  { text: 'Annuler', style: 'cancel' },
                ])
              }
            />
          ))}
        </View>

        <Text style={styles.other}>Autres données locales : 245,3 Mo</Text>

        <Pressable onPress={onSync} style={styles.syncRow} accessibilityRole="button">
          <Ionicons name="reload-outline" size={22} color={Colors.textPrimary} />
          <View style={styles.syncText}>
            <Text style={styles.syncTitle}>Synchroniser maintenant</Text>
            <Text style={styles.syncSub}>Dernière synchronisation : {lastSync}</Text>
          </View>
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={onDeleteAll} style={styles.deleteRow} accessibilityRole="button">
          <Ionicons name="download-outline" size={22} color={Colors.textPrimary} />
          <Text style={styles.deleteText}>Supprimer les téléchargements</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  used: {
    marginTop: 18,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  bar: {
    height: 6,
    marginTop: 18,
    marginHorizontal: 16,
    borderRadius: 3,
    backgroundColor: Colors.dotInactive,
    overflow: 'hidden',
  },
  barFill: { height: 6, backgroundColor: Colors.primary },
  caption: {
    marginTop: 18,
    paddingHorizontal: 16,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  list: { marginTop: 28, borderTopWidth: 0 },
  other: {
    marginTop: 16,
    paddingHorizontal: 16,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  syncRow: {
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncText: { marginLeft: 14 },
  syncTitle: { fontSize: 16, color: Colors.textPrimary },
  syncSub: { marginTop: 3, fontSize: 13, color: Colors.textSecondary },
  divider: { height: 1, marginTop: 8, backgroundColor: Colors.border },
  deleteRow: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteText: {
    marginLeft: 14,
    fontSize: 15,
    color: Colors.danger,
  },
});