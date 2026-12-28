import { router, usePathname } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/theme';
import { useGame, useT } from '../store/game';

export function T({ style, ...p }: TextProps) {
  const rtl = useGame(s => s.lang === 'ar');
  return <Text maxFontSizeMultiplier={1.2} {...p} style={[ui.text, rtl && ui.rtl, style]} />;
}
export function Button({ label, onPress, quiet }: { label: string; onPress: () => void; quiet?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [ui.button, quiet && ui.quiet, pressed && ui.pressed]}>
      <T style={[ui.buttonText, quiet && ui.quietText]}>{label}</T>
    </Pressable>
  );
}
export function Screen({ children, nav }: { children: ReactNode; nav?: boolean }) {
  const t = useT();
  const path = usePathname();
  const tabs = [['/', t('home')], ['/statistics', t('stats')], ['/settings', t('settings')]] as const;
  return (
    <SafeAreaView style={ui.screen}>
      <ScrollView contentContainerStyle={ui.content}>{children}</ScrollView>
      {nav && <View style={ui.nav}>{tabs.map(([href, label]) => (
        <Pressable key={href} style={ui.tab} onPress={() => router.replace(href)}>
          <T style={{ fontSize: 13, color: path === href ? C.primary : C.sage, fontWeight: path === href ? '700' : '400' }}>{label}</T>
        </Pressable>
      ))}</View>}
    </SafeAreaView>
  );
}
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 16, width: '100%', maxWidth: 520, alignSelf: 'center' },
  text: { color: C.primary, fontSize: 15 },
  rtl: { writingDirection: 'rtl' },
  title: { fontSize: 28, fontWeight: '700' },
  muted: { color: C.sage },
  card: { backgroundColor: C.surface, borderRadius: 20, padding: 20, gap: 8, borderWidth: 1, borderColor: C.gray },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  button: { backgroundColor: C.primary, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center' },
  buttonText: { color: C.surface, fontWeight: '600' },
  quiet: { backgroundColor: C.gray },
  quietText: { color: C.primary },
  pressed: { opacity: 0.6 },
  nav: { flexDirection: 'row', borderTopWidth: 1, borderColor: C.gray },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14 },
});
