import { useThemedStyles } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '@/src/shared/ui/ScreenHeader';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';

export default function SavedScreen() {
  useThemedStyles(styles);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Réponses enregistrées" onBack={() => router.back()} />

      <View style={styles.empty}>
        <View style={styles.icon}>
          <Ionicons name="bookmark-outline" size={28} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Aucune réponse enregistrée</Text>
        <Text style={styles.description}>
          La sauvegarde des réponses n’est pas encore prise en charge par le serveur.
        </Text>
        <Pressable
          onPress={() => router.replace('/new-chat')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonLabel}>Poser une question</Text>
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
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 30,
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
