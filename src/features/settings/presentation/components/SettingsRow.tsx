import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
};

/** Ligne des paramètres : icône, libellé, valeur actuelle, chevron. */
export default function SettingsRow({ icon, label, value, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="h-12 flex-row items-center px-4 data-[active=true]:bg-card"
    >
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text className="ml-3 min-w-0 flex-1 text-base text-foreground" numberOfLines={1}>
        {label}
      </Text>
      <HStack className="items-center gap-2">
        {value ? (
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            {value}
          </Text>
        ) : null}
        <Ionicons name="chevron-forward" size={20} color={colors.text} />
      </HStack>
    </Pressable>
  );
}
