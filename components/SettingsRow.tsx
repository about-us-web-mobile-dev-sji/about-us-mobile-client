import { useTheme } from '@/src/core/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Switch, Text, View } from 'react-native';

import Pressable from '@/src/shared/ui/InteractivePressable';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type Props = {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
};

export default function SettingsRow({
  icon,
  label,
  value,
  onPress,
  switchValue,
  onSwitchChange,
}: Props) {
  const { colors } = useTheme();
  const hasSwitch = switchValue !== undefined;

  return (
    <Pressable
      onPress={onPress}
      disabled={hasSwitch}
      accessibilityRole={hasSwitch ? undefined : 'button'}
      style={({ pressed }) => [
        styles.row,
        pressed && !hasSwitch && { backgroundColor: colors.surface },
      ]}
    >
      <Ionicons name={icon} size={22} color={colors.text} />
      <Text style={[styles.label, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>

      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#FFFFFF"
        />
      ) : (
        <View style={styles.right}>
          {value ? <Text style={[styles.value, { color: colors.textMuted }]} numberOfLines={1}>{value}</Text> : null}
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  label: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    fontSize: 16,
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { fontSize: 14 },
});