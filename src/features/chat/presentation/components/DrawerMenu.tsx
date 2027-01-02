import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/src/core/theme/theme';
import ConversationItem from '@/src/features/chat/presentation/components/ConversationItem';
import { useConversationDrawerViewModel } from '@/src/features/chat/presentation/view-models/use-conversation-drawer.view-model';
import AppLogo from '@/src/shared/ui/AppLogo';
import ContextMenu from '@/src/shared/ui/ContextMenu';
import IconButton from '@/src/shared/ui/IconButton';
import RenameDialog from '@/src/shared/ui/RenameDialog';
import { Box } from '@/src/shared/ui/gluestack/box';
import { Divider } from '@/src/shared/ui/gluestack/divider';
import { Drawer, DrawerBackdrop, DrawerContent } from '@/src/shared/ui/gluestack/drawer';
import { HStack } from '@/src/shared/ui/gluestack/hstack';
import { Pressable } from '@/src/shared/ui/gluestack/pressable';
import { Text } from '@/src/shared/ui/gluestack/text';

type Props = {
  visible: boolean;
  onClose: () => void;
  activeConversationId?: string;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const NAV_ITEMS: { icon: IconName; label: string; route: Href }[] = [
  { icon: 'search-outline', label: 'Recherche', route: '/search' },
  { icon: 'bookmark-outline', label: 'Réponses enregistrées', route: '/saved' },
  { icon: 'document-text-outline', label: 'Documents', route: '/documents' },
];

const FOOTER_ITEMS: { icon: IconName; label: string; route: Href }[] = [
  { icon: 'cloud-offline-outline', label: 'Mode hors ligne', route: '/offline-chat' },
  { icon: 'settings-outline', label: 'Paramètres', route: '/settings' },
];

/** Menu latéral : nouveau chat, navigation, historique des conversations. */
export default function DrawerMenu({ visible, onClose, activeConversationId }: Props) {
  const { colors } = useTheme();
  const drawer = useConversationDrawerViewModel(visible, onClose, activeConversationId);

  return (
    <>
      <Drawer isOpen={visible} onClose={drawer.requestClose} anchor="left" size="lg">
        <DrawerBackdrop />
        <DrawerContent className="max-w-[340px] p-0">
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
            <HStack className="h-14 items-center gap-3 px-4">
              <AppLogo width={38} />
              <Text className="flex-1 text-[17px] font-bold text-foreground">About-us</Text>
              <IconButton onPress={drawer.requestClose} className="-mx-[9px]" accessibilityRole="button" accessibilityLabel="Fermer">
                <Ionicons name="close" size={26} color={colors.text} />
              </IconButton>
            </HStack>

            <Box className="px-4 py-2">
              <Pressable
                onPress={() => drawer.go('/new-chat', true)}
                accessibilityRole="button"
                className="h-11 flex-row items-center justify-center gap-2 rounded-full border border-border bg-card data-[active=true]:bg-background"
              >
                <Ionicons name="create-outline" size={20} color={colors.primary} />
                <Text className="text-[15px] font-semibold text-primary">Nouveau chat</Text>
              </Pressable>
            </Box>

            {NAV_ITEMS.map((item) => (
              <Pressable
                key={item.label}
                onPress={() => drawer.go(item.route)}
                accessibilityRole="button"
                className="h-12 flex-row items-center px-4 data-[active=true]:bg-card"
              >
                <Ionicons name={item.icon} size={22} color={colors.text} />
                <Text className="ml-3 text-base text-foreground">{item.label}</Text>
              </Pressable>
            ))}

            <Divider className="mt-2 bg-border" />
            <Text className="px-4 pb-2 pt-4 text-[13px] text-muted-foreground">Historique</Text>
            <ScrollView className="flex-1" contentContainerClassName="grow pb-2" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              {drawer.loading && <Text className="px-4 pt-2 text-[13px] leading-[19px] text-muted-foreground">Chargement…</Text>}
              {!drawer.loading && drawer.error && (
                <Pressable onPress={drawer.reload} accessibilityRole="button" className="px-4 pt-2">
                  <Text className="text-[13px] leading-[19px] text-destructive">{drawer.error}</Text>
                  <Text className="mt-2 text-[13px] text-primary">Réessayer</Text>
                </Pressable>
              )}
              {!drawer.loading && !drawer.error && drawer.conversations.length === 0 && (
                <Text className="px-4 pt-2 text-[13px] leading-[19px] text-muted-foreground">Aucune conversation pour le moment.</Text>
              )}
              {!drawer.loading &&
                !drawer.error &&
                drawer.conversations.map((conversation) => (
                  <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    onPress={drawer.openConversation}
                    onLongPress={(item, anchor) => void drawer.openMenu(item, anchor)}
                  />
                ))}
            </ScrollView>

            <Divider className="mt-2 bg-border" />
            <Box className="pb-1">
              {FOOTER_ITEMS.map((item) => (
                <Pressable
                  key={item.label}
                  onPress={() => drawer.go(item.route)}
                  accessibilityRole="button"
                  className="h-12 flex-row items-center px-4 data-[active=true]:bg-card"
                >
                  <Ionicons name={item.icon} size={22} color={colors.text} />
                  <Text className="ml-3 text-base text-foreground">{item.label}</Text>
                </Pressable>
              ))}
            </Box>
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
