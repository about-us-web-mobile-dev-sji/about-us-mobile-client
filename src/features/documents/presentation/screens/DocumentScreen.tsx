import { useThemedStyles } from '@/src/core/theme/theme';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import DocumentActionsSheet from '@/src/features/documents/presentation/components/DocumentActionsSheet';
import DocumentHeader from '@/src/features/documents/presentation/components/DocumentHeader';
import DocumentToolbar from '@/src/features/documents/presentation/components/DocumentToolbar';
import Pressable from '@/src/shared/ui/InteractivePressable';
import { Colors } from '@/src/core/theme/colors';
import { useDocumentViewerViewModel } from '@/src/features/documents/presentation/view-models/use-document-viewer.view-model';

export default function DocumentScreen() {
  useThemedStyles(styles);
  const viewer = useDocumentViewerViewModel();

  return (
    <View style={styles.container}>

      <SafeAreaView edges={['top']} style={styles.top}>
        <DocumentHeader
          title={viewer.title}
          subtitle={viewer.fromLibrary ? 'Médiathèque' : '14 / 32'}
          onBack={viewer.back}
          onSearch={viewer.search}
        />
        <DocumentToolbar
          label={viewer.fromLibrary ? 'Document de la médiathèque' : 'Aucun document'}
          onEditPress={viewer.showActions}
          onDownloadPress={viewer.download}
          onMorePress={viewer.showActions}
        />
      </SafeAreaView>

      <View style={styles.pageArea}>
        {viewer.fromLibrary ? (
          <View style={styles.remoteDocument}>
            {viewer.documentUrl ? (
              <>
                <Text style={styles.remoteText}>
                  Le document est stocké dans la médiathèque de votre école.
                </Text>
                <Pressable
                  onPress={viewer.open}
                  accessibilityRole="button"
                  style={styles.openButton}
                >
                  <Text style={styles.openButtonText}>Ouvrir le document</Text>
                </Pressable>
              </>
            ) : viewer.error ? (
              <Text style={styles.remoteError}>{viewer.error}</Text>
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
              onPress={viewer.browse}
              accessibilityRole="button"
              style={styles.openButton}
            >
              <Text style={styles.openButtonText}>Parcourir les documents</Text>
            </Pressable>
          </View>
        )}
      </View>

      <DocumentActionsSheet
        visible={viewer.actionsVisible}
        onClose={viewer.hideActions}
        onShare={viewer.share}
        onAskAbout={viewer.askAbout}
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
