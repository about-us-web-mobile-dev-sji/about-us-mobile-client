import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentHeader from '@/components/DocumentHeader';
import DocumentPage from '@/components/DocumentPage';
import DocumentToolbar from '@/components/DocumentToolbar';
import { Colors } from '@/constants/colors';

export default function DocumentScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <SafeAreaView edges={['top']} style={styles.top}>
        <DocumentHeader
          title="Règlement intérieur 2026"
          subtitle="14 / 32"
          onBack={() => router.back()}
        />
        <DocumentToolbar label="PDF · v3" />
      </SafeAreaView>

      <View style={styles.pageArea}>
        <DocumentPage />
      </View>

      <SafeAreaView edges={['bottom']}>
        <Text style={styles.hint}>Écartez deux doigts pour agrandir</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.pageBackground },
  top: { backgroundColor: Colors.background },
  pageArea: { flex: 1, marginTop: 16, marginHorizontal: 12 },
  hint: {
    paddingVertical: 18,
    fontSize: 14,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
});