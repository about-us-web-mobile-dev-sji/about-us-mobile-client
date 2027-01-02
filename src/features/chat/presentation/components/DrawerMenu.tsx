import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/src/core/theme/theme';
import ConversationItem from '@/src/features/chat/presentation/components/ConversationItem';
import { useConversationDrawerViewModel } from '@/src/features/chat/presentation/view-models/use-conversation-drawer.view-model';
import ContextMenu from '@/src/shared/ui/ContextMenu';
import IconButton from '@/src/shared/ui/IconButton';
import RenameDialog from '@/src/shared/ui/RenameDialog';
import { Avatar, AvatarImage } from '@/src/shared/ui/gluestack/avatar';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Drawer, DrawerBackdrop, DrawerContent } from '@/src/shared/ui/gluestack/drawer';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Input, InputField, InputSlot } from '@/src/shared/ui/gluestack/input';
import { Text } from '@/src/shared/ui/gluestack/text';
import { VStack } from '@/src/shared/ui/gluestack/vstack';

type Props = {
  visible: boolean;
  onClose: () => void;
  activeConversationId?: string;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const NAV_ITEMS: { icon: IconName; label: string; route: Href }[] = [
  { icon: 'document-text-outline', label: 'Documents', route: '/documents' },
  { icon: 'bookmark-outline', label: 'Réponses enregistrées', route: '/saved' },
];

/** Menu latéral : nouveau chat, navigation, historique des conversations. */
export default function DrawerMenu({ visible, onClose, activeConversationId }: Props) {
  const { colors } = useTheme();
  const drawer = useConversationDrawerViewModel(visible, onClose, activeConversationId);

  return (
    <>
      <Drawer isOpen={visible} onClose={drawer.requestClose} anchor="left" size="lg">
        <DrawerBackdrop />
        <DrawerContent className="w-full p-0">
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <HStack className="items-center gap-2 px-4 pb-2 pt-3">
              <Input className="h-11 flex-1 gap-2 rounded-full border border-border bg-field px-3">
                <InputSlot>
                  <Ionicons name="search-outline" size={20} color={colors.text} />
                </InputSlot>
                <InputField
                  value={drawer.query}
                  onChangeText={drawer.setQuery}
                  placeholder="Rechercher"
                  placeholderTextColor={colors.textSubtle}
                  className="py-0 text-[15px] text-foreground"
                  returnKeyType="search"
                />
              </Input>
              <IconButton onPress={() => drawer.go('/new-chat', true)} accessibilityRole="button" accessibilityLabel="Nouveau chat">
                <Ionicons name="create-outline" size={22} color={colors.text} />
              </IconButton>
              <IconButton onPress={drawer.requestClose} className="-mr-2" accessibilityRole="button" accessibilityLabel="Fermer">
                <Ionicons name="close" size={24} color={colors.text} />
              </IconButton>
            </HStack>

            {NAV_ITEMS.map((item) => (
              <Pressable
                key={item.label}
                onPress={() => drawer.go(item.route)}
                accessibilityRole="button"
                className="h-11 flex-row items-center px-4 data-[active=true]:bg-card"
              >
                <Ionicons name={item.icon} size={22} color={colors.text} />
                <Text className="ml-3 text-base text-foreground">{item.label}</Text>
              </Pressable>
            ))}

            <ScrollView className="flex-1" contentContainerClassName="grow pb-2" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {drawer.loading && <Text className="px-4 pt-4 text-[13px] text-subtle">Chargement…</Text>}
              {!drawer.loading && drawer.error && (
                <Pressable onPress={drawer.reload} accessibilityRole="button" className="px-4 pt-4">
                  <Text className="text-[13px] leading-[19px] text-destructive">{drawer.error}</Text>
                  <Text className="mt-2 text-[13px] text-primary">Réessayer</Text>
                </Pressable>
              )}
              {!drawer.loading && !drawer.error && drawer.groups.length === 0 && (
                <Text className="px-4 pt-4 text-[13px] text-subtle">
                  {drawer.query ? 'Aucune conversation ne correspond.' : 'Aucune conversation pour le moment.'}
                </Text>
              )}
              {!drawer.loading &&
                !drawer.error &&
                drawer.groups.map((group) => (
                  <Box key={group.title}>
                    <Text className="px-4 pb-1 pt-4 text-[13px] text-subtle">{group.title}</Text>
                    {group.items.map((conversation) => (
                      <ConversationItem
                        key={conversation.id}
                        conversation={conversation}
                        active={conversation.id === activeConversationId}
                        onPress={drawer.openConversation}
                        onLongPress={(item, anchor) => void drawer.openMenu(item, anchor)}
                      />
                    ))}
                  </Box>
                ))}
            </ScrollView>

            <Divider className="bg-border" />
            <Pressable
              onPress={() => drawer.go('/settings')}
              accessibilityRole="button"
              accessibilityLabel="Paramètres"
              className="h-16 flex-row items-center gap-3 px-4 data-[active=true]:bg-card"
            >
              <Avatar className="overflow-hidden" style={{ width: 32, height: 32 }}>
                <AvatarImage source={require('@/assets/images/avatar.png')} alt="" style={{ width: 32, height: 32, borderRadius: 16 }} />
              </Avatar>
              <VStack className="min-w-0 flex-1">
                <Text className="text-[15px] font-medium text-foreground" numberOfLines={1}>
                  {drawer.user?.email ?? 'Mon compte'}
                </Text>
                <Text className="text-xs text-muted-foreground" numberOfLines={1}>
                  Paramètres
                </Text>
              </VStack>
              <Ionicons name="ellipsis-horizontal" size={18} color={colors.textMuted} />
            </Pressable>
          </SafeAreaView>
        </DrawerContent>
      </Drawer>

      <ContextMenu
        visible={drawer.menu !== null}
        anchor={drawer.menu?.anchor ?? null}
        items={[
          {
            label: drawer.menu?.conversation.isPinned ? 'Désépingler' : 'Épingler',
            icon: drawer.menu?.conversation.isPinned ? 'pin-outline' : 'pin',
            onPress: drawer.togglePin,
          },
          { label: 'Renommer', icon: 'pencil-outline', onPress: drawer.startRename },
          { label: 'Supprimer', icon: 'trash-outline', danger: true, onPress: drawer.confirmDelete },
        ]}
        onClose={drawer.closeMenu}
      />

      {drawer.renaming ? (
        <RenameDialog initialValue={drawer.renaming.title} onClose={drawer.cancelRename} onSave={drawer.rename} />
      ) : null}
    </>
  );
}
