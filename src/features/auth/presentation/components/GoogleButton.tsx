import { Button, ButtonText } from '@/src/shared/ui/gluestack/button';
import { Image } from '@/src/shared/ui/gluestack/image';

type Props = { label: string; onPress: () => void; disabled?: boolean };

/** Bouton « Se connecter avec Google ». */
export default function GoogleButton({ label, onPress, disabled = false }: Props) {
  return (
    <Button
      variant="outline"
      onPress={onPress}
      isDisabled={disabled}
      accessibilityState={{ disabled }}
      className="h-12 justify-start gap-3 rounded-[14px] border-border bg-background pl-5 shadow-sm data-[active=true]:opacity-70 data-[disabled=true]:opacity-55"
    >
      <Image source={require('@/assets/images/google-g.png')} size="none" className="h-5 w-5" resizeMode="contain" alt="" />
      <ButtonText className="text-[15px] font-semibold text-foreground">{label}</ButtonText>
    </Button>
  );
}
