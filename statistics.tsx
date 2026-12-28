import { View } from 'react-native';
import { Screen, T, ui } from '../src/components/ui';
import { clock, day, useGame, useT } from '../src/store/game';

export default function Statistics() {
  const t = useT();
  const { solved, best, streak, lastDaily } = useGame();
  const alive = lastDaily === day() || lastDaily === day(-1);
  const items = [[t('solved'), solved], [t('best'), best === null ? '–' : clock(best)], [t('streak'), alive ? streak : 0]] as const;
  return (
    <Screen nav>
      <T style={ui.title}>{t('stats')}</T>
      {items.map(([label, value]) => <View key={label} style={[ui.card, ui.line]}><T>{label}</T><T style={ui.title}>{value}</T></View>)}
    </Screen>
  );
}
