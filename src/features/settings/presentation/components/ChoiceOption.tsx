import { Box } from '@/src/shared/ui/gluestack/box';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  label: string;
  selected: boolean;
  selectedLabel: string;
  accessibilityLabel: string;
  onPress: () => void;
};

/** Option à choix unique (thème, langue) : libellé à gauche, bouton radio à droite, comme sur les maquettes. */
export default function ChoiceOption({ label, selected, accessibilityLabel, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      className="h-12 flex-row items-center justify-between data-[active=true]:opacity-70"
    >
      <Text className="text-base text-foreground">{label}</Text>
      <Box className={`h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-primary' : 'border-subtle'}`}>
        {selected ? <Box className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
      </Box>
    </Pressable>
  );
}
