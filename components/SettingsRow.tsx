import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Switch, Text, View } from 'react-native';

import Pressable from '@/components/InteractivePressable';
import { Colors } from '@/constants/colors';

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
  const hasSwitch = switchValue !== undefined;

  return (
    <Pressable
      onPress={onPress}
      disabled={hasSwitch}
      accessibilityRole={hasSwitch ? undefined : 'button'}
      style={({ pressed }) => [styles.row, pressed && !hasSwitch && styles.pressed]}
    >
      <Ionicons name={icon} size={22} color={Colors.textPrimary} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      {hasSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: Colors.dotInactive, true: Colors.primary }}
          thumbColor="#FFFFFF"
        />
      ) : (
        <View style={styles.right}>
          {value ? <Text style={styles.value} numberOfLines={1}>{value}</Text> : null}
          <Ionicons name="chevron-forward" size={20} color={Colors.textPrimary} />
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
  pressed: { backgroundColor: Colors.surface },
  label: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { fontSize: 14, color: Colors.textSecondary },
});