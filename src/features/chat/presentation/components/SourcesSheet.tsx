import { ScrollView, StyleSheet, Text, View } from 'react-native';

import BottomSheet from '@/src/shared/ui/BottomSheet';
import SourceItem from '@/src/features/chat/presentation/components/SourceItem';
import { Colors } from '@/src/core/theme/colors';
import type { Source } from '@/src/features/chat/domain/models/source';
import { formatSourceLocation } from '@/src/features/chat/presentation/formatters/source.formatter';

type Props = {
  visible: boolean;
  sources: Source[];
  onClose: () => void;
  onSelect: (source: Source) => void;
};

export default function SourcesSheet({ visible, sources, onClose, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} title="Sources citées" onClose={onClose}>
      <ScrollView style={styles.list} contentContainerStyle={styles.content}>
        {sources.length > 0 ? (
          sources.map((source, index) => (
            <SourceItem
              key={source.id}
              referenceNumber={index + 1}
              name={source.documentName}
              meta={formatSourceLocation(source)}
              excerpt={source.excerpt}
              onPress={() => onSelect(source)}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune référence n’a été fournie pour cette réponse.</Text>
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  list: { maxHeight: '72%' },
  content: { paddingBottom: 8 },
  empty: { paddingHorizontal: 20, paddingVertical: 28 },
  emptyText: { fontSize: 14, lineHeight: 21, color: Colors.textSecondary },
});