import { useNetInfo } from '@react-native-community/netinfo';
import { createContext, useContext, useMemo } from 'react';

export type NetworkStatus = {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string | null;
};

type NetworkContextValue = {
  status: NetworkStatus;
  isOnline: boolean;
  isOffline: boolean;
};

const NetworkContext = createContext<NetworkContextValue | null>(null);

export function NetworkProvider({ children }: { children: React.ReactNode }) {
  const netInfo = useNetInfo();
  // Dérivé de NetInfo à chaque rendu : pas d'état en double à resynchroniser.
  const status = useMemo<NetworkStatus>(
    () => ({
      isConnected: netInfo.isConnected ?? false,
      isInternetReachable: netInfo.isInternetReachable ?? null,
      type: netInfo.type ?? null,
    }),
    [netInfo.isConnected, netInfo.isInternetReachable, netInfo.type],
  );

  const isOnline = useMemo(() => {
    return status.isConnected && status.isInternetReachable !== false;
  }, [status]);

  const isOffline = useMemo(() => {
    return !isOnline;
  }, [isOnline]);

  const value = useMemo<NetworkContextValue>(
    () => ({
      status,
      isOnline,
      isOffline,
    }),
    [status, isOnline, isOffline],
  );

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork(): NetworkContextValue {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within NetworkProvider.');
  }
  return context;
}
