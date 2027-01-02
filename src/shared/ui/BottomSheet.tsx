import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';

import { useTheme } from '@/src/core/theme/theme';
import IconButton from '@/src/shared/ui/IconButton';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
} from '@/src/shared/ui/gluestack/actionsheet';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Heading } from '@/src/shared/ui/gluestack/heading';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

/** Panneau du bas avec titre et bouton de fermeture, sur l'Actionsheet de gluestack. */
export default function BottomSheet({ visible, title, onClose, children }: Props) {
  const { colors } = useTheme();
  return (
    <Actionsheet isOpen={visible} onClose={onClose}>
      <ActionsheetBackdrop />
      <ActionsheetContent className="items-stretch rounded-t-[20px] px-0 pt-2">
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator className="h-1 w-9 bg-muted-foreground" />
        </ActionsheetDragIndicatorWrapper>
        <HStack className="items-center justify-between px-4 py-4">
          <Heading className="flex-1 text-lg font-bold text-foreground" numberOfLines={1}>
            {title}
          </Heading>
          <IconButton onPress={onClose} size={25} hitSlop={8} accessibilityRole="button" accessibilityLabel="Fermer">
            <Ionicons name="close" size={22} color={colors.text} />
          </IconButton>
        </HStack>
        <VStack className="w-full">{children}</VStack>
      </ActionsheetContent>
    </Actionsheet>
  );
}
