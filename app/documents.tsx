import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PdfIcon from '@/components/PdfIcon';
import ScreenHeader from '@/components/ScreenHeader';
import { Colors } from '@/constants/colors';
import { SCHOOL_DOCUMENTS } from '@/constants/mockData';

export default function DocumentsScreen() {
  useThemedStyles(styles);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Documents" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.caption}>Documents de votre école</Text>

        <View style={styles.list}>
          {SCHOOL_DOCUMENTS.map((doc, i) => (
            <View key={doc.id}>
              <Pressable
                onPress={() => router.push('/document')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <PdfIcon />
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={1}>
                    {doc.name}
                  </Text>
                  <Text style={styles.meta}>
                    {doc.version} · {doc.size} · {doc.pages} pages
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
              </Pressable>
              {i < SCHOOL_DOCUMENTS.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  caption: {
    marginTop: 8,
    marginHorizontal: 16,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  list: {
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  pressed: { backgroundColor: Colors.surface },
  info: { flex: 1, marginLeft: 14, marginRight: 12 },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  meta: {
    marginTop: 3,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
