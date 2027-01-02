import { Avatar, AvatarImage } from '@/src/shared/ui/gluestack/avatar';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = { name: string; email: string; school: string };

/** Carte du compte connecté. */
export default function ProfileCard({ name, email, school }: Props) {
  return (
    <HStack className="items-center px-4 py-3.5">
      <Avatar className="h-11 w-11">
        <AvatarImage source={require('@/assets/images/avatar.png')} alt="Avatar" />
      </Avatar>
      <VStack className="ml-3 min-w-0 flex-1">
        <Text className="text-base font-bold text-foreground" numberOfLines={1}>
          {name}
        </Text>
        <Text className="mt-1 text-[13px] text-muted-foreground" numberOfLines={1}>
          {email}
        </Text>
        <Text className="mt-0.5 text-xs text-muted-foreground" numberOfLines={1}>
          {school}
        </Text>
      </VStack>
    </HStack>
  );
}
