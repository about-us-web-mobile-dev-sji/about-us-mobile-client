import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { Animated, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemedStyles } from '@/src/core/theme/theme';
import { Colors } from '@/src/core/theme/colors';
import ConversationItem from '@/src/features/chat/presentation/components/ConversationItem';
import { useConversationDrawerViewModel } from '@/src/features/chat/presentation/view-models/use-conversation-drawer.view-model';
import AppLogo from '@/src/shared/ui/AppLogo';
import ContextMenu from '@/src/shared/ui/ContextMenu';
import IconButton from '@/src/shared/ui/IconButton';
import Pressable from '@/src/shared/ui/InteractivePressable';
import RenameDialog from '@/src/shared/ui/RenameDialog';

type Props = {
  visible: boolean;
  onClose: () => void;
  activeConversationId?: string;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function DrawerMenu({ visible, onClose, activeConversationId }: Props) {
  useThemedStyles(styles);
  const drawer = useConversationDrawerViewModel(visible, onClose, activeConversationId);
  const { animation } = drawer;

  const navItems: { icon: IconName; label: string; route: Href }[] = [
    { icon: 'search-outline', label: 'Recherche', route: '/search' },
    { icon: 'bookmark-outline', label: 'Réponses enregistrées', route: '/saved' },
    { icon: 'document-text-outline', label: 'Documents', route: '/documents' },
  ];

  return (
    <>
      <Modal
        visible={animation.mounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={drawer.requestClose}
      >
        <View style={styles.overlay}>
          <Animated.View
            pointerEvents="none"
            style={[styles.backdrop, { opacity: animation.backdropOpacity }]}
          />
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={drawer.requestClose}
            feedback={false}
            accessibilityLabel="Fermer le menu"
          />

          <Animated.View
            style={[
              styles.drawer,
              { width: animation.drawerWidth, transform: [{ translateX: animation.translateX }] },
            ]}
          >
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
              <View style={styles.topBar}>
                <AppLogo width={38} />
                <Text style={styles.brand}>About-us</Text>
                <IconButton
                  onPress={drawer.requestClose}
                  size={44}
                  style={styles.closeButton}
                  accessibilityRole="button"
                  accessibilityLabel="Fermer"
                >
                  <Ionicons name="close" size={26} color={Colors.textPrimary} />
                </IconButton>
              </View>

              <View style={styles.newChatWrap}>
                <Pressable
                  onPress={() => {
                    drawer.go('/new-chat', true);
                  }}
                  feedback={false}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.newChatBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="create-outline" size={20} color={Colors.primary} />
                  <Text style={styles.newChatLabel}>Nouveau chat</Text>
                </Pressable>
              </View>

              <View>
                {navItems.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => drawer.go(item.route)}
                    feedback={false}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                  >
                    <Ionicons name={item.icon} size={22} color={Colors.textPrimary} />
                    <Text style={styles.rowLabel}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Historique</Text>
              <ScrollView
                style={styles.historyList}
                contentContainerStyle={styles.historyContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {drawer.loading && (
                  <View style={styles.historyStatus}>
                    <Text style={styles.historyMessageText}>Chargement…</Text>
                  </View>
                )}
                {!drawer.loading && drawer.error && (
                  <Pressable
                    onPress={drawer.reload}
                    feedback={false}
                    accessibilityRole="button"
                    style={styles.historyMessage}
                  >
                    <Text style={styles.historyError}>{drawer.error}</Text>
                    <Text style={styles.historyRetry}>Réessayer</Text>
                  </Pressable>
                )}
                {!drawer.loading && !drawer.error && drawer.conversations.length === 0 && (
                  <Text style={[styles.historyMessage, styles.historyMessageText]}>
                    Aucune conversation pour le moment.
                  </Text>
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

              <View style={styles.bottomBar}>
                <View style={styles.divider} />
                <Pressable
                  onPress={() => drawer.go('/offline-chat')}
                  feedback={false}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Ionicons name="cloud-offline-outline" size={22} color={Colors.textPrimary} />
                  <Text style={styles.rowLabel}>Mode hors ligne</Text>
                </Pressable>
                <Pressable
                  onPress={() => drawer.go('/settings')}
                  feedback={false}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Ionicons name="settings-outline" size={22} color={Colors.textPrimary} />
                  <Text style={styles.rowLabel}>Paramètres</Text>
                </Pressable>
              </View>
            </SafeAreaView>
          </Animated.View>
          <ContextMenu
            inline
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
            <RenameDialog
              inline
              initialValue={drawer.renaming.title}
              onClose={drawer.cancelRename}
              onSave={drawer.rename}
            />
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    height: '100%',
    backgroundColor: Colors.background,
  },
  safe: { flex: 1 },
  topBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 12,
  },
  brand: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  closeButton: { marginHorizontal: -9 },
  newChatWrap: { paddingHorizontal: 16, paddingVertical: 8 },
  newChatBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.sourceBorder,
    backgroundColor: Colors.inputBackground,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newChatLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
  pressed: { backgroundColor: Colors.surface },
  row: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  rowLabel: {
    marginLeft: 12,
    fontSize: 16,
    color: Colors.textPrimary,
  },
  divider: {
    height: 1,
    marginTop: 8,
    backgroundColor: Colors.border,
  },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  historyList: { flex: 1 },
  historyContent: { flexGrow: 1, paddingBottom: 8 },
  historyStatus: { paddingHorizontal: 16, paddingTop: 8 },
  historyMessage: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  historyMessageText: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  historyError: { fontSize: 13, lineHeight: 19, color: Colors.danger },
  historyRetry: { marginTop: 8, fontSize: 13, color: Colors.primary },
  bottomBar: {
    paddingBottom: 4,
  },
});
