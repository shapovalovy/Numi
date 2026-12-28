import { Pressable, Switch, View } from 'react-native';
import { Screen, T, ui } from '../src/components/ui';
import { Lang, LANGS } from '../src/constants/i18n';
import { C } from '../src/constants/theme';
import { useGame, useT } from '../src/store/game';

export default function Settings() {
  const t = useT();
  const { lang, setLang, haptics, toggleHaptics } = useGame();
  return (
    <Screen nav>
      <T style={ui.title}>{t('settings')}</T>
      <View style={[ui.card, ui.line]}><T>{t('haptics')}</T><Switch value={haptics} onValueChange={toggleHaptics} trackColor={{ true: C.sage }} /></View>
      <T style={ui.muted}>{t('language')}</T>
      <View style={ui.card}>
        {(Object.keys(LANGS) as Lang[]).map(l => (
          <Pressable key={l} onPress={() => setLang(l)} style={[ui.line, { paddingVertical: 10 }]}>
            <T>{LANGS[l]}</T><T>{l === lang ? '✓' : ''}</T>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
