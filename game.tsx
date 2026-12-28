import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, AppState, Pressable, View } from 'react-native';
import { SudokuGrid } from '../src/components/SudokuGrid';
import { Button, Screen, T, ui } from '../src/components/ui';
import { C } from '../src/constants/theme';
import { clock, useGame, useT } from '../src/store/game';

export default function GameScreen() {
  const t = useT();
  const { game, input, erase, undo, hint, start, tick } = useGame();
  const [selected, setSelected] = useState<number | null>(null);
  const [noting, setNoting] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => { if (AppState.currentState === 'active') tick(); }, 1000);
    return () => clearInterval(id);
  }, [paused, tick]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => { if (s !== 'active') setPaused(true); });
    return () => sub.remove();
  }, []);
  if (!game) return <Redirect href="/" />;
  const newGame = () => Alert.alert(t('newGame'), t('confirm'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('newGame'), onPress: () => { start(); setSelected(null); setPaused(false); } },
  ]);
  const tools = [
    ['✎', t('notes'), () => setNoting(!noting)],
    ['⌫', t('erase'), () => { if (selected !== null) erase(selected); }],
    ['↶', t('undo'), undo],
    ['✦', t('hint'), () => { const i = hint(selected); if (i !== null) setSelected(i); }],
  ] as const;
  return (
    <Screen>
      <View style={ui.line}>
        <Button quiet label={t('back')} onPress={() => router.back()} />
        <Button quiet label={t('newGame')} onPress={newGame} />
      </View>
      <View style={ui.line}>
        <T>{t('mistakes')}: {game.mistakes}</T>
        <T style={{ fontVariant: ['tabular-nums'] }}>{clock(game.seconds)}</T>
        <Button quiet label={t(paused ? 'resume' : 'pause')} onPress={() => setPaused(!paused)} />
      </View>
      {paused && !game.done ? (
        <View style={ui.card}><Button label={t('resume')} onPress={() => setPaused(false)} /></View>
      ) : (
        <>
          <SudokuGrid game={game} selected={selected} onSelect={setSelected} />
          {game.done ? (
            <View style={ui.card}><T style={ui.title}>{t('won')}</T><Button label={t('newGame')} onPress={() => { start(); setSelected(null); }} /></View>
          ) : (
            <>
              <View style={[ui.line, { direction: 'ltr', gap: 4 }]}>{[1,2,3,4,5,6,7,8,9].map(d => (
                <Pressable key={d} onPress={() => { if (selected !== null) input(selected, d, noting); }}
                  style={({ pressed }) => [{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10, backgroundColor: C.surface }, pressed && ui.pressed]}>
                  <T style={{ fontSize: 24 }}>{d}</T>
                </Pressable>
              ))}</View>
              <View style={ui.line}>{tools.map(([icon, label, press], i) => (
                <Pressable key={label} onPress={press} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: i === 0 && noting ? C.selected : 'transparent' }}>
                  <T style={{ fontSize: 22 }}>{icon}</T><T style={{ fontSize: 12 }}>{label}</T>
                </Pressable>
              ))}</View>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
