import type { ReactNode } from 'react';

import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = { title: string; withDivider?: boolean; children: ReactNode };

/** Groupe de lignes des paramètres, avec son titre. */
export default function SettingsSection({ title, withDivider = true, children }: Props) {
  return (
    <Box>
      {withDivider && <Divider className="mt-2 bg-border" />}
      <Text className="px-4 pb-2 pt-5 text-[13px] text-muted-foreground">{title}</Text>
      {children}
    </Box>
  );
}
