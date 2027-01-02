import '@/global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { setBackgroundColorAsync } from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';

import { LanguageProvider } from '@/src/core/i18n/language';
import { ThemeProvider, useTheme } from '@/src/core/theme/theme';
import { DialogProvider } from '@/src/shared/ui/dialog/DialogProvider';
import { GluestackUIProvider } from '@/src/shared/ui/gluestack/gluestack-ui-provider';

function RootStack() {
  const { mode, colors } = useTheme();

  useEffect(() => {
    void setBackgroundColorAsync(colors.background).catch((error: unknown) => {
      console.error('[ThemeService] Unable to update system UI background.', error);
    });
  }, [colors.background]);

  return (
    <GluestackUIProvider mode={mode}>
      <DialogProvider>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            gestureEnabled: true,
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerTitleStyle: { color: colors.text },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="walkthrough" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="login" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="new-chat" options={{ animation: 'fade', gestureEnabled: false }} />
          <Stack.Screen name="chat" options={{ animation: 'fade', gestureEnabled: false }} />
        </Stack>
      </DialogProvider>
    </GluestackUIProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <LanguageProvider>
          <RootStack />
        </LanguageProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
