import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';

type Props = { label: string; onPress: () => void };

/** Question suggérée sur l'écran d'accueil du chat. */
export default function SuggestionChip({ label, onPress }: Props) {
  return (
    <Button
      variant="secondary"
      onPress={onPress}
      className="h-[38px] self-start rounded-full bg-card px-4 data-[active=true]:opacity-60"
    >
      <ButtonText className="text-sm font-medium text-foreground">{label}</ButtonText>
    </Button>
  );
}
