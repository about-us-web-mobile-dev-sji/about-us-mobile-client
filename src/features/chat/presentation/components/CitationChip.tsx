import { Text } from '@/src/shared/ui/gluestack/text';

type Props = { label: string; onPress?: () => void };

/** Numéro de source dans le texte d'une réponse (« [2] »). */
export default function CitationChip({ label, onPress }: Props) {
  return (
    <Text
      onPress={onPress}
      accessibilityRole={onPress ? 'link' : undefined}
      accessibilityLabel={`Ouvrir la référence ${label}`}
      suppressHighlighting
      className={`rounded-md bg-tint text-xs font-medium leading-[19px] ${onPress ? 'text-primary' : 'text-muted-foreground'}`}
    >
      {` ${label} `}
    </Text>
  );
}
