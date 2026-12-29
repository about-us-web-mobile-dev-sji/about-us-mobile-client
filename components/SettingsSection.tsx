import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type Props = {
  title: string;
  withDivider?: boolean;
  children: ReactNode;
};

export default function SettingsSection({ title, withDivider = true, children }: Props) {
  return (
    <View>
      {withDivider && <View style={styles.divider} />}
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    marginTop: 8,
    backgroundColor: Colors.border,
  },
  title: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
});