import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/src/core/theme/theme';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Switch } from '@/src/shared/ui/gluestack/switch';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  /** Interrupteur à droite au lieu du chevron. */
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
};

/** Ligne des paramètres : icône, libellé, valeur actuelle, chevron. */
export default function SettingsRow({ icon, label, value, onPress, switchValue, onSwitchChange }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={switchValue !== undefined ? () => onSwitchChange?.(!switchValue) : onPress}
      accessibilityRole={switchValue !== undefined ? 'switch' : 'button'}
      className="h-12 flex-row items-center px-4 data-[active=true]:bg-card"
    >
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text className="ml-3 min-w-0 flex-1 text-base text-foreground" numberOfLines={1}>
        {label}
      </Text>
      {switchValue !== undefined ? (
        <Switch value={switchValue} onValueChange={onSwitchChange} trackColor={{ false: colors.border, true: colors.primary }} thumbColor="#FFFFFF" />
      ) : (
      <HStack className="items-center gap-2">
        {value ? (
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            {value}
          </Text>
        ) : null}
        <Ionicons name="chevron-forward" size={20} color={colors.text} />
      </HStack>
      )}
    </Pressable>
  );
}
