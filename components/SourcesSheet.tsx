import BottomSheet from '@/components/BottomSheet';
import SourceItem from '@/components/SourceItem';

export type Source = {
  id: string;
  name: string;
  version: string;
  page: number;
  excerpt: string;
};

type Props = {
  visible: boolean;
  sources: Source[];
  onClose: () => void;
  onSelect: (source: Source) => void;
};

export default function SourcesSheet({ visible, sources, onClose, onSelect }: Props) {
  return (
    <BottomSheet visible={visible} title="Sources" onClose={onClose}>
      {sources.map((source) => (
        <SourceItem
          key={source.id}
          name={source.name}
          meta={`${source.version} · page ${source.page}`}
          excerpt={source.excerpt}
          onPress={() => onSelect(source)}
        />
      ))}
    </BottomSheet>
  );
}