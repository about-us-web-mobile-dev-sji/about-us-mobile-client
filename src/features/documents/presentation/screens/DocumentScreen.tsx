import { useThemedStyles } from '@/src/core/theme/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentActionsSheet from '@/src/features/documents/presentation/components/DocumentActionsSheet';
import DocumentHeader from '@/src/features/documents/presentation/components/DocumentHeader';
import DocumentToolbar from '@/src/features/documents/presentation/components/DocumentToolbar';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';
import { listSchoolResources } from '@/src/features/documents/infrastructure/mediatheque.api';

export default function DocumentScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const { resourceId, title, url } = useLocalSearchParams<{
    resourceId?: string;
    title?: string;
    url?: string;
  }>();
  const [actionsVisible, setActionsVisible] = useState(false);
  const [resourceUrl, setResourceUrl] = useState(url || '');
  const [resourceError, setResourceError] = useState<string | null>(null);
  const documentTitle = title || 'Document';
  const isRemoteResource = Boolean(resourceId);

  useEffect(() => {
    if (!resourceId || resourceUrl) return;
    let active = true;
    listSchoolResources()
      .then((resources) => {
        const resource = resources.find((item) => item.id === resourceId);
        if (!resource) throw new Error('Ce document est introuvable dans la médiathèque.');
        if (active) setResourceUrl(resource.url);
      })
      .catch((cause: unknown) => {
        if (active) {
          setResourceError(
            cause instanceof Error ? cause.message : 'Impossible de charger ce document.',
          );
        }
      });
    return () => {
      active = false;
    };
  }, [resourceId, resourceUrl]);

  const openRemoteDocument = async () => {
    if (!resourceUrl) {
      Alert.alert('Document indisponible', resourceError ?? 'Le lien du document est absent.');
      return;
    }
    try {
      await Linking.openURL(resourceUrl);
    } catch (error) {
      Alert.alert(
        'Ouverture impossible',
        error instanceof Error ? error.message : 'Le lien du document n’a pas pu être ouvert.',
      );
    }
  };

  const onDownload = () => {
    Alert.alert(
      'Téléchargement indisponible',
      'Le téléchargement des documents hors ligne n’est pas encore pris en charge.',
    );
  };

  return (
    <View style={styles.container}>

      <SafeAreaView edges={['top']} style={styles.top}>
        <DocumentHeader
          title={documentTitle}
          subtitle={isRemoteResource ? 'Médiathèque' : '14 / 32'}
          onBack={() => router.back()}
          onSearch={() => router.push('/search')}
        />
        <DocumentToolbar
          label={isRemoteResource ? 'Document de la médiathèque' : 'Aucun document'}
          onEditPress={() => setActionsVisible(true)}
          onDownloadPress={onDownload}
          onMorePress={() => setActionsVisible(true)}
        />
      </SafeAreaView>

      <View style={styles.pageArea}>
        {isRemoteResource ? (
          <View style={styles.remoteDocument}>
            {resourceUrl ? (
              <>
                <Text style={styles.remoteText}>
                  Le document est stocké dans la médiathèque de votre école.
                </Text>
                <Pressable
                  onPress={openRemoteDocument}
                  accessibilityRole="button"
                  style={styles.openButton}
                >
                  <Text style={styles.openButtonText}>Ouvrir le document</Text>
                </Pressable>
              </>
            ) : resourceError ? (
              <Text style={styles.remoteError}>{resourceError}</Text>
            ) : (
              <ActivityIndicator color={Colors.primary} />
            )}
          </View>
        ) : (
          <View style={styles.remoteDocument}>
            <Text style={styles.remoteError}>
              Aucun document sélectionné. Choisissez un document dans la médiathèque.
            </Text>
            <Pressable
              onPress={() => router.replace('/documents')}
              accessibilityRole="button"
              style={styles.openButton}
            >
              <Text style={styles.openButtonText}>Parcourir les documents</Text>
            </Pressable>
          </View>
        )}
      </View>

      <DocumentActionsSheet
        visible={actionsVisible}
        onClose={() => setActionsVisible(false)}
        onShare={async () => {
          setActionsVisible(false);
          if (!isRemoteResource || !resourceUrl) {
            Alert.alert('Partager', 'Aucun lien de document disponible.');
            return;
          }
          try {
            await Share.share({ message: resourceUrl });
          } catch (error) {
            Alert.alert(
              'Partage impossible',
              error instanceof Error ? error.message : 'Le lien n’a pas pu être partagé.',
            );
          }
        }}
        onAskAbout={() => {
          setActionsVisible(false);
          router.push({
            pathname: '/chat',
            params: {
              question: 'Résume ce document',
              document: resourceId ?? '',
              documentName: documentTitle,
            },
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.pageBackground },
  top: { backgroundColor: Colors.background },
  pageArea: { flex: 1, marginTop: 16, marginHorizontal: 12 },
  remoteDocument: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 20,
  },
  remoteText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  remoteError: { textAlign: 'center', color: Colors.danger },
  openButton: {
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: Colors.primary,
  },
  openButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
