import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useGame } from '../src/store/game';

export default function Layout() {
  const [ready, setReady] = useState(useGame.persist.hasHydrated());
  useEffect(() => {
    const off = useGame.persist.onFinishHydration(() => setReady(true));
    if (useGame.persist.hasHydrated()) setReady(true);
    return off;
  }, []);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </SafeAreaProvider>
  );
}
