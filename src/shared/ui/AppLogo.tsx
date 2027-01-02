import type { StyleProp, ViewStyle } from 'react-native';

import { Box } from '@/src/shared/ui/gluestack/box';
import { Image } from '@/src/shared/ui/gluestack/image';

type Props = { width?: number; style?: StyleProp<ViewStyle> };

const RATIO = 330 / 212; // largeur / hauteur du logo

export default function AppLogo({ width = 64, style }: Props) {
  return (
    <Box style={[{ width, height: width / RATIO }, style]}>
      <Image
        source={require('@/assets/images/logo.png')}
        size="none"
        style={{ width, height: width / RATIO }}
        resizeMode="contain"
        alt="Logo About-us"
      />
    </Box>
  );
}
