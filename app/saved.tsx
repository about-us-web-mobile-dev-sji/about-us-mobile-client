import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from '@/components/ScreenHeader';
import { Colors } from '@/constants/colors';

const SAVED_ANSWERS = [
  {
    id: '1',
    question: 'Quelles sont les conditions de passage en ING5 ?',
    answer:
      'Valider les 60 crédits ECTS de l’année, effectuer les stages obligatoires et obtenir la validation du jury de fin d’année.',
    source: 'Règlement',
    date: 'Aujourd’hui',
  },
  {
    id: '2',
    question: 'Quels sont les tarifs de la cantine ?',
    answer:
      'Le tarif normal du repas est de 3,50 €. Un tarif réduit est appliqué pour les étudiants boursiers.',
    source: 'Vie étudiante',
    date: 'Hier',
  },
  {
    id: '3',
    question: 'Quelles sont les consignes de sécurité du labo ?',
    answer:
      'Le port de la blouse et des lunettes de protection est obligatoire. Les produits chimiques doivent être rangés après usage.',
    source: 'Sécurité labo',
    date: 'Cette semaine',
  },
];

export default function SavedScreen() {
  useThemedStyles(styles);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Réponses enregistrées" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.count}>{SAVED_ANSWERS.length} réponses enregistrées</Text>

        {SAVED_ANSWERS.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({ pathname: '/chat', params: { question: item.question } })
            }
            accessibilityRole="button"
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.question} numberOfLines={2}>
                {item.question}
              </Text>
              <Ionicons name="bookmark" size={18} color={Colors.primary} />
            </View>

            <Text style={styles.answer} numberOfLines={3}>
              {item.answer}
            </Text>

            <View style={styles.footer}>
              <View style={styles.chip}>
                <Text style={styles.chipText}>{item.source}</Text>
              </View>
              <Text style={styles.date}>{item.date}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  count: {
    marginTop: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  card: {
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  pressed: { backgroundColor: Colors.surface },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  question: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  answer: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 11,
    backgroundColor: Colors.tint,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.primary,
  },
  date: { fontSize: 12, color: Colors.textSecondary },
});
