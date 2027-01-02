import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Pressable from '@/src/shared/ui/InteractivePressable';
import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import { Colors } from '@/src/core/theme/colors';

export default function DownloadsScreen() {
  useThemedStyles(styles);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Téléchargements hors ligne" onBack={() => router.back()} />

      <View style={styles.empty}>
        <View style={styles.icon}>
          <Ionicons name="cloud-download-outline" size={30} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Aucun téléchargement</Text>
        <Text style={styles.description}>
          Les documents de la médiathèque sont consultables en ligne. Leur enregistrement sur cet appareil n’est pas encore disponible.
        </Text>
        <Pressable
          onPress={() => router.push('/documents')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Parcourir les documents</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  icon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: Colors.tint,
  },
  title: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    color: Colors.textPrimary,
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: Colors.primary,
  },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
});
