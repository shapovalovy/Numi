import { router } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';
import { Button, Screen, T, ui } from '../src/components/ui';
import { useGame, useT, day } from '../src/store/game';

export default function Home() {
  const t = useT();
  const { start, game, streak, lastDaily } = useGame();
  const alive = lastDaily === day() || lastDaily === day(-1);
  const open = (daily: boolean) => {
    if (daily && game && !game.done && game.daily !== day() && game.history.length) {
      Alert.alert(t('daily'), t('confirm'), [{ text: t('cancel'), style: 'cancel' }, { text: t('play'), onPress: () => { start(true); router.push('/game'); } }]);
      return;
    }
    if (daily || !game || game.done) start(daily);
    router.push('/game');
  };
  const modes = [['classic', '9×9 Sudoku'], ['mini', t('quick')], ['killer', t('sum')], ['dailyShort', t('everyday')]] as const;
  return (
    <Screen nav>
      <View style={ui.line}>
        <View style={{ flex: 1 }}><T style={[ui.title, { letterSpacing: 6 }]}>NUMI</T><T style={ui.muted}>{t('tagline')}</T></View>
        <Pressable accessibilityLabel={t('settings')} hitSlop={12} onPress={() => router.replace('/settings')}><T style={{ fontSize: 26 }}>⚙︎</T></Pressable>
      </View>
      <View style={ui.card}>
        <T style={ui.title}>{t('daily')}</T>
        <T style={ui.muted}>{t('moment')}</T>
        <T>{t('streak')}: {alive ? streak : 0}</T>
        <Button label={t('play')} onPress={() => open(true)} />
      </View>
      <T style={{ fontSize: 20, fontWeight: '600' }}>{t('modes')}</T>
      {modes.map(([key, text], i) => (
        <Pressable key={key} disabled={i > 0} onPress={() => open(false)} style={[ui.card, i > 0 && ui.pressed]}>
          <View style={ui.line}><T style={{ fontSize: 18, fontWeight: '700' }}>{t(key)}</T>{i > 0 && <T style={ui.muted}>{t('soon')}</T>}</View>
          <T style={ui.muted}>{text}</T>
        </Pressable>
      ))}
    </Screen>
  );
}
