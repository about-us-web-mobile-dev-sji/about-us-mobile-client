import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '@/src/core/theme/theme';
import * as Haptics from 'expo-haptics';
import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppLogo from '@/src/shared/ui/AppLogo';
import ContextMenu, { type ContextMenuAnchor } from '@/src/shared/ui/ContextMenu';
import IconButton from '@/src/shared/ui/IconButton';
import Pressable from '@/src/shared/ui/InteractivePressable';
import RenameDialog from '@/src/shared/ui/RenameDialog';
import { Colors } from '@/src/core/theme/colors';
import {
  deleteChatConversation,
  listChatConversations,
  renameChatConversation,
  setChatConversationPinned,
  type ChatConversationSummary,
} from '@/src/features/chat/infrastructure/chat.api';

type Props = {
  visible: boolean;
  onClose: () => void;
  activeConversationId?: string;
};

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type DrawerRoute =
  | '/search'
  | '/saved'
  | '/documents'
  | '/offline-chat'
  | '/settings';

export default function DrawerMenu({ visible, onClose, activeConversationId }: Props) {
  useThemedStyles(styles);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(width * 0.84, 340);
  const [modalMounted, setModalMounted] = useState(false);
  const [conversations, setConversations] = useState<ChatConversationSummary[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyReload, setHistoryReload] = useState(0);
  const historyLoading = visible && !historyLoaded;
  const modalMountedRef = useRef(false);
  const closingRef = useRef(false);
  const animationIdRef = useRef(0);
  const pendingNavigationRef = useRef<{ target: Href; replace: boolean } | null>(null);
  const [translateX] = useState(() => new Animated.Value(-drawerWidth));
  const [backdropOpacity] = useState(() => new Animated.Value(0));

  const [menuConversation, setMenuConversation] = useState<ChatConversationSummary | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<ContextMenuAnchor | null>(null);
  const [renameTarget, setRenameTarget] = useState<ChatConversationSummary | null>(null);

  const animateOpen = useCallback(() => {
    const animationId = ++animationIdRef.current;
    closingRef.current = false;
    pendingNavigationRef.current = null;
    modalMountedRef.current = true;
    setModalMounted(true);
    translateX.stopAnimation();
    backdropOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(({ finished }) => {
      if (!finished || animationId !== animationIdRef.current) return;
      closingRef.current = false;
    });
  }, [backdropOpacity, translateX]);

  const animateClose = useCallback((afterClose?: () => void) => {
    if (!modalMountedRef.current) {
      afterClose?.();
      return;
    }
    if (closingRef.current) return;
    closingRef.current = true;
    const animationId = ++animationIdRef.current;
    translateX.stopAnimation();
    backdropOpacity.stopAnimation();

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: -drawerWidth,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(({ finished }) => {
      if (!finished || animationId !== animationIdRef.current) return;
      modalMountedRef.current = false;
      closingRef.current = false;
      setModalMounted(false);

      const navigation = pendingNavigationRef.current;
      pendingNavigationRef.current = null;
      if (navigation) {
        if (navigation.replace) router.replace(navigation.target);
        else router.push(navigation.target);
      }
      afterClose?.();
    });
  }, [backdropOpacity, drawerWidth, router, translateX]);

  useEffect(() => {
    if (visible) {
      if (!modalMountedRef.current || closingRef.current) animateOpen();
    } else {
      animateClose();
    }
  }, [animateClose, animateOpen, visible]);

  useEffect(() => {
    if (!modalMountedRef.current) translateX.setValue(-drawerWidth);
  }, [drawerWidth, translateX]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    listChatConversations()
      .then((items) => {
        if (active) {
          setConversations(items);
          setHistoryError(null);
          setHistoryLoaded(true);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setHistoryError(
            cause instanceof Error ? cause.message : "Impossible de charger l'historique.",
          );
          setHistoryLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [historyReload, visible]);

  const requestClose = () => {
    // Back/overlay: close pop-up or rename sheet first, then the sidebar.
    if (renameTarget) {
      setRenameTarget(null);
      return;
    }
    if (menuConversation) {
      setMenuConversation(null);
      return;
    }
    if (!modalMountedRef.current || closingRef.current) return;
    pendingNavigationRef.current = null;
    setHistoryLoaded(false);
    setHistoryError(null);
    animateClose();
    onClose();
  };

  const go = (target: Href, replace = false) => {
    if (!modalMountedRef.current || closingRef.current) return;
    pendingNavigationRef.current = { target, replace };
    setHistoryLoaded(false);
    setHistoryError(null);
    setMenuConversation(null);
    animateClose();
    onClose();
  };


  const openConversationMenu = async (conversation: ChatConversationSummary, anchor: ContextMenuAnchor) => {
    if (Platform.OS !== 'web') {
      try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    }
    // Keep the sidebar open; the menu renders inline inside the drawer Modal.
    setMenuAnchor(anchor);
    setMenuConversation(conversation);
  };

  const onRename = (conversation: ChatConversationSummary) => {
    setMenuConversation(null);
    setRenameTarget(conversation);
  };

  const confirmDelete = (conversation: ChatConversationSummary) => {
    setMenuConversation(null);
    Alert.alert('Supprimer la conversation ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await deleteChatConversation(conversation.id);
              setConversations((current) => current.filter((c) => c.id !== conversation.id));
              if (activeConversationId === conversation.id) {
                go('/new-chat', true);
              }
            } catch (cause) {
              Alert.alert(
                'Suppression impossible',
                cause instanceof Error
                  ? cause.message
                  : "La conversation n'a pas pu être supprimée. (Le backend doit exposer DELETE /chat/conversations/:id.)",
              );
            }
          })();
        },
      },
    ]);
  };

  const onTogglePin = async (conversation: ChatConversationSummary) => {
    const pinned = Boolean(conversation.pinnedAt);
    setMenuConversation(null);
    try {
      const updated = await setChatConversationPinned(conversation.id, !pinned);
      setConversations((current) =>
        current
          .map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
          .sort((a, b) => {
            const ap = a.pinnedAt ? 1 : 0;
            const bp = b.pinnedAt ? 1 : 0;
            if (ap !== bp) return bp - ap;
            return (b.updatedAt || '').localeCompare(a.updatedAt || '');
          }),
      );
    } catch (cause) {
      Alert.alert(
        'Action indisponible',
        cause instanceof Error
          ? cause.message
          : "L'épinglage dépend du backend (endpoint PATCH /chat/conversations/:id/pin).",
      );
    }
  };

  const saveRename = async (title: string) => {
    if (!renameTarget) return;
    try {
      const updated = await renameChatConversation(renameTarget.id, title);
      setConversations((current) => current.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)));
      setRenameTarget(null);
    } catch (cause) {
      Alert.alert(
        'Renommage impossible',
        cause instanceof Error ? cause.message : "Le nom de la conversation n'a pas pu être enregistré.",
      );
    }
  };

  const navItems: { icon: IconName; label: string; route: Href }[] = [
    { icon: 'search-outline', label: 'Recherche', route: '/search' },
    { icon: 'bookmark-outline', label: 'Réponses enregistrées', route: '/saved' },
    { icon: 'document-text-outline', label: 'Documents', route: '/documents' },
  ];

  return (
    <>
      <Modal
        visible={modalMounted}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={requestClose}
      >
        <View style={styles.overlay}>
          <Animated.View
            pointerEvents="none"
            style={[styles.backdrop, { opacity: backdropOpacity }]}
          />
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={requestClose}
            feedback={false}
            accessibilityLabel="Fermer le menu"
          />

          <Animated.View
            style={[
              styles.drawer,
              { width: drawerWidth, transform: [{ translateX }] },
            ]}
          >
            <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
              <View style={styles.topBar}>
                <AppLogo width={38} />
                <Text style={styles.brand}>About-us</Text>
                <IconButton
                  onPress={requestClose}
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
                    go('/new-chat', true);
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
                    onPress={() => go(item.route)}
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
                {historyLoading && (
                  <View style={styles.historyStatus}>
                    <Text style={styles.historyMessageText}>Chargement…</Text>
                  </View>
                )}
                {!historyLoading && historyError && (
                  <Pressable
                    onPress={() => setHistoryReload((current) => current + 1)}
                    feedback={false}
                    accessibilityRole="button"
                    style={styles.historyMessage}
                  >
                    <Text style={styles.historyError}>{historyError}</Text>
                    <Text style={styles.historyRetry}>Réessayer</Text>
                  </Pressable>
                )}
                {!historyLoading && !historyError && conversations.length === 0 && (
                  <Text style={[styles.historyMessage, styles.historyMessageText]}>
                    Aucune conversation pour le moment.
                  </Text>
                )}
                {!historyLoading &&
                  !historyError &&
                  conversations.map((conversation) => (
                    <Pressable
                      key={conversation.id}
                      onPress={() =>
                        go({
                          pathname: '/chat',
                          params: { conversationId: conversation.id },
                        })
                      }
                      onLongPress={(e) => {
                        const { pageX, pageY } = e.nativeEvent;
                        void openConversationMenu(conversation, { x: pageX - 20, y: pageY - 10, width: 40, height: 20 });
                      }}
                      delayLongPress={350}
                      feedback={false}
                      accessibilityRole="button"
                      accessibilityLabel={`Ouvrir ${conversation.title}`}
                      style={({ pressed }) => [
                        styles.historyRow,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons
                        name={conversation.pinnedAt ? 'pin' : 'chatbubble-ellipses-outline'}
                        size={18}
                        color={conversation.pinnedAt ? Colors.primary : Colors.textSecondary}
                      />
                      <Text style={styles.historyRowTitle} numberOfLines={1}>
                        {conversation.title}
                      </Text>
                    </Pressable>
                  ))}
              </ScrollView>

              <View style={styles.bottomBar}>
                <View style={styles.divider} />
                <Pressable
                  onPress={() => go('/offline-chat')}
                  feedback={false}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                >
                  <Ionicons name="cloud-offline-outline" size={22} color={Colors.textPrimary} />
                  <Text style={styles.rowLabel}>Mode hors ligne</Text>
                </Pressable>
                <Pressable
                  onPress={() => go('/settings')}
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
            visible={menuConversation !== null}
            anchor={menuAnchor}
            items={
              menuConversation
                ? [
                    {
                      label: menuConversation.pinnedAt ? 'Désépingler' : 'Épingler',
                      icon: menuConversation.pinnedAt ? 'pin-outline' : 'pin',
                      onPress: () => void onTogglePin(menuConversation),
                    },
                    {
                      label: 'Renommer',
                      icon: 'pencil-outline',
                      onPress: () => onRename(menuConversation),
                    },
                    {
                      label: 'Supprimer',
                      icon: 'trash-outline',
                      danger: true,
                      onPress: () => confirmDelete(menuConversation),
                    },
                  ]
                : []
            }
            onClose={() => setMenuConversation(null)}
          />

          {renameTarget ? (
            <RenameDialog
              inline
              initialValue={renameTarget.title}
              onClose={() => setRenameTarget(null)}
              onSave={(title) => void saveRename(title)}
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
  historyRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  historyRowTitle: {
    flex: 1,
    minWidth: 0,
    marginLeft: 12,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  bottomBar: {
    paddingBottom: 4,
  },
});
