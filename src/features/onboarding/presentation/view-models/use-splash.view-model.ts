import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { authModule } from '@/src/app.module';

const SPLASH_DURATION_MS = 1000;

/**
 * Écran de démarrage : au moins une seconde à l'écran, puis le chat si une
 * session existe, sinon la présentation.
 */
export function useSplashViewModel() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();

    void authModule.hasActiveSession
      .execute()
      .catch(() => false)
      .then((hasSession) => {
        const target = hasSession ? '/new-chat' : '/walkthrough';
        const remaining = Math.max(0, SPLASH_DURATION_MS - (Date.now() - startedAt));
        timer = setTimeout(() => {
          if (!cancelled) router.replace(target);
        }, remaining);
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [router]);
}
