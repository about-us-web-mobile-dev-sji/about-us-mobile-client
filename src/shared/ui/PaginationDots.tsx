import { Box } from '@/src/shared/ui/gluestack/box';
import { HStack } from '@/src/shared/ui/gluestack/hstack';

type Props = { total: number; activeIndex: number };

/** Points de pagination : le point actif est allongé. */
export default function PaginationDots({ total, activeIndex }: Props) {
  return (
    <HStack className="items-center gap-1.5" accessibilityRole="progressbar">
      {Array.from({ length: total }).map((_, index) => (
        <Box
          key={index}
          className={`h-1.5 rounded-full ${index === activeIndex ? 'w-[18px] bg-primary' : 'w-1.5 bg-border'}`}
        />
      ))}
    </HStack>
  );
}
