import { Box } from '@/src/shared/ui/gluestack/box';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = { width?: number };

/** Pictogramme de fichier PDF, à l'échelle de `width`. */
export default function PdfIcon({ width = 32 }: Props) {
  return (
    <Box
      className="items-center justify-end overflow-hidden bg-destructive"
      style={{ width, height: width * 1.25, borderRadius: width * 0.16, paddingBottom: width * 0.19 }}
    >
      <Box
        className="absolute right-0 top-0 bg-white/35"
        style={{ width: width * 0.34, height: width * 0.34, borderBottomLeftRadius: width * 0.12 }}
      />
      <Text className="font-extrabold text-white" style={{ fontSize: width * 0.28 }}>
        PDF
      </Text>
    </Box>
  );
}
