import { useTheme } from '@/src/core/theme/theme';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  withDivider?: boolean;
  children: ReactNode;
};

export default function SettingsSection({
  title, withDivider = true, children 
}: Props) {
  const { colors } = useTheme();
  
  return (
    <View>
      {withDivider && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
      <Text style={[styles.title, { color: colors.textMuted }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    marginTop: 8,
  },
  title: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
    fontSize: 13,
  },
});