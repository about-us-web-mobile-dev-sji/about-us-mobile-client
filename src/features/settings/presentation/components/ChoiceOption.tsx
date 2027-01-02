import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  label: string;
  selected: boolean;
  selectedLabel: string;
  accessibilityLabel: string;
  onPress: () => void;
};

/** Option à choix unique (thème, langue), encadrée en couleur quand elle est choisie. */
export default function ChoiceOption({ label, selected, selectedLabel, accessibilityLabel, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      className={`min-h-14 flex-row items-center justify-between rounded-xl border px-4 data-[active=true]:opacity-70 ${
        selected ? 'border-primary bg-card' : 'border-border bg-background'
      }`}
    >
      <Text className="text-base font-semibold text-foreground">{label}</Text>
      {selected ? (
        <HStack className="items-center gap-2">
          <Text className="text-[13px] font-semibold text-primary">{selectedLabel}</Text>
          <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
        </HStack>
      ) : null}
    </Pressable>
  );
}
