import { useThemedStyles } from '@/services/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentActionsSheet from '@/components/DocumentActionsSheet';
import DocumentHeader from '@/components/DocumentHeader';
import DocumentPage from '@/components/DocumentPage';
import DocumentToolbar from '@/components/DocumentToolbar';
import { Colors } from '@/constants/colors';

const DOC_TITLE = 'Règlement intérieur 2026';

export default function DocumentScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [actionsVisible, setActionsVisible] = useState(false);

  const onDownload = () => {
    setActionsVisible(false);
    Alert.alert('Téléchargé', `${DOC_TITLE} est maintenant disponible hors ligne.`);
  };

  const onDelete = () => {
    setActionsVisible(false);
    Alert.alert(
      'Supprimer ce document ?',
      'Le document ne sera plus disponible hors ligne.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive' },
      ],
    );
  };

  return (
    <View style={styles.container}>

      <SafeAreaView edges={['top']} style={styles.top}>
        <DocumentHeader
          title={DOC_TITLE}
          subtitle="14 / 32"
          onBack={() => router.back()}
          onSearch={() => router.push('/search')}
        />
        <DocumentToolbar
          label="PDF · v3"
          onEditPress={() => setActionsVisible(true)}
          onDownloadPress={onDownload}
          onMorePress={() => setActionsVisible(true)}
        />
      </SafeAreaView>

      <View style={styles.pageArea}>
        <DocumentPage />
      </View>

      <SafeAreaView edges={['bottom']}>
        <Text style={styles.hint}>Écartez deux doigts pour agrandir</Text>
      </SafeAreaView>

      <DocumentActionsSheet
        visible={actionsVisible}
        onClose={() => setActionsVisible(false)}
        onDownload={onDownload}
        onShare={() => {
          setActionsVisible(false);
          Alert.alert('Partager', 'Partage simulé (maquette sans backend).');
        }}
        onAskAbout={() => {
          setActionsVisible(false);
          router.push({
            pathname: '/chat',
            params: { question: 'Résume ce document', document: DOC_TITLE },
          });
        }}
        onDelete={onDelete}
      />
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
