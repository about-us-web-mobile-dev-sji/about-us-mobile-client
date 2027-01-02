import { useThemedStyles } from '@/src/core/theme/theme';
import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type Props = {
  width?: number;
  style?: StyleProp<ViewStyle>;
};

const RATIO = 330 / 212; // largeur / hauteur du logo

export default function AppLogo({
  width = 64, style 
}: Props) {
  useThemedStyles(styles);
  return (
    <View style={[{ width, height: width / RATIO }, style]}>
      <Image
        source={require('@/assets/images/logo.png')}
        style={styles.image}
        contentFit="contain"
        accessibilityLabel="Logo About-us"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});