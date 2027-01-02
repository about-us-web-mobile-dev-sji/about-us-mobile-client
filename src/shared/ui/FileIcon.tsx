import { Box } from '@/src/shared/ui/gluestack/box';
import { Text } from '@/src/shared/ui/gluestack/text';

const KINDS = {
  pdf: { label: 'PDF', className: 'bg-[#E5252A]' },
  document: { label: 'DOC', className: 'bg-[#2B6CE0]' },
  image: { label: 'IMG', className: 'bg-[#16A34A]' },
} as const;

type Props = { kind?: keyof typeof KINDS; width?: number };

/** Pictogramme de fichier (PDF rouge, DOC bleu, IMG vert), à l'échelle de `width`. */
export default function FileIcon({ kind = 'pdf', width = 32 }: Props) {
  const { label, className } = KINDS[kind];
  return (
    <Box
      className={`items-center justify-end overflow-hidden ${className}`}
      style={{ width, height: width * 1.25, borderRadius: width * 0.16, paddingBottom: width * 0.19 }}
    >
      <Box
        className="absolute right-0 top-0 bg-white/35"
        style={{ width: width * 0.34, height: width * 0.34, borderBottomLeftRadius: width * 0.12 }}
      />
      <Text className="font-extrabold text-white" style={{ fontSize: width * 0.28 }}>
        {label}
      </Text>
    </Box>
  );
}
