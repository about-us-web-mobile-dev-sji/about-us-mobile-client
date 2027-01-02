import { useRouter, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, useWindowDimensions } from 'react-native';

const OPEN_MS = 250;
const CLOSE_MS = 200;

/**
 * Glissement du menu latéral. Le menu reste monté pendant l'animation de
 * fermeture ; une navigation demandée pendant la fermeture part à la fin.
 */
export function useDrawerAnimation(visible: boolean) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(width * 0.84, 340);
  const [mounted, setMounted] = useState(false);
  const [translateX] = useState(() => new Animated.Value(-drawerWidth));
  const [backdropOpacity] = useState(() => new Animated.Value(0));
  const mountedRef = useRef(false);
  const closingRef = useRef(false);
  const animationId = useRef(0);
  const pendingNavigation = useRef<{ target: Href; replace: boolean } | null>(null);
  const useNativeDriver = Platform.OS !== 'web';

  const animate = useCallback(
    (toX: number, toOpacity: number, duration: number, easing: (value: number) => number) =>
      Animated.parallel([
        Animated.timing(translateX, { toValue: toX, duration, easing, useNativeDriver }),
        Animated.timing(backdropOpacity, { toValue: toOpacity, duration, easing, useNativeDriver }),
      ]),
    [backdropOpacity, translateX, useNativeDriver],
  );

  const open = useCallback(() => {
    const id = ++animationId.current;
    closingRef.current = false;
    pendingNavigation.current = null;
    mountedRef.current = true;
    setMounted(true);
    translateX.stopAnimation();
    backdropOpacity.stopAnimation();
    animate(0, 1, OPEN_MS, Easing.out(Easing.cubic)).start(({ finished }) => {
      if (finished && id === animationId.current) closingRef.current = false;
    });
  }, [animate, backdropOpacity, translateX]);

  const close = useCallback(() => {
    if (!mountedRef.current || closingRef.current) return;
    closingRef.current = true;
    const id = ++animationId.current;
    translateX.stopAnimation();
    backdropOpacity.stopAnimation();
    animate(-drawerWidth, 0, CLOSE_MS, Easing.in(Easing.cubic)).start(({ finished }) => {
      if (!finished || id !== animationId.current) return;
      mountedRef.current = false;
      closingRef.current = false;
      setMounted(false);
      const navigation = pendingNavigation.current;
      pendingNavigation.current = null;
      if (navigation?.replace) router.replace(navigation.target);
      else if (navigation) router.push(navigation.target);
    });
  }, [animate, backdropOpacity, drawerWidth, router, translateX]);

  useEffect(() => {
    if (visible) {
      if (!mountedRef.current || closingRef.current) open();
    } else {
      close();
    }
  }, [close, open, visible]);

  useEffect(() => {
    if (!mountedRef.current) translateX.setValue(-drawerWidth);
  }, [drawerWidth, translateX]);

  /** Vrai si le menu est ouvert et ne se ferme pas déjà. */
  const isInteractive = useCallback(() => mountedRef.current && !closingRef.current, []);

  /** Navigation lancée une fois le menu fermé. */
  const navigateAfterClose = useCallback((target: Href, replace: boolean) => {
    pendingNavigation.current = { target, replace };
  }, []);

  return { mounted, drawerWidth, translateX, backdropOpacity, isInteractive, navigateAfterClose };
}
