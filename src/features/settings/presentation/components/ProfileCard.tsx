import { useTheme } from '@/src/core/theme/theme';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  name: string;
  email: string;
  school: string;
};

export default function ProfileCard({
  name, email, school 
}: Props) {
  const { colors } = useTheme();
  
  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/images/avatar.png')}
        style={styles.avatar}
        contentFit="cover"
      />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{name}</Text>
        <Text style={[styles.email, { color: colors.textMuted }]} numberOfLines={1}>{email}</Text>
        <Text style={[styles.school, { color: colors.textMuted }]} numberOfLines={1}>{school}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  info: { marginLeft: 12, flex: 1, minWidth: 0 },
  name: { fontSize: 16, fontWeight: '700' },
  email: { marginTop: 4, fontSize: 13 },
  school: { marginTop: 2, fontSize: 12 },
});