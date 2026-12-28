import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Key, Lang, LANGS, translate } from '../constants/i18n';
import { isSolved, PUZZLES, related } from '../engine/sudoku';

type Snap = { values: number[]; notes: number[][] };
export type Game = Snap & { puzzle: number; daily: string | null; history: Snap[]; mistakes: number; seconds: number; done: boolean };
type State = {
  lang: Lang; haptics: boolean; game: Game | null; solved: number; best: number | null; streak: number; lastDaily: string | null;
  start: (daily?: boolean) => void; input: (i: number, d: number, noting: boolean) => void; erase: (i: number) => void;
  undo: () => void; hint: (i: number | null) => number | null; tick: () => void;
  setLang: (l: Lang) => void; toggleHaptics: () => void;
};
export const day = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
const device = getLocales()[0]?.languageCode ?? 'en';
const snap = (g: Game): Snap => ({ values: g.values, notes: g.notes });
const buzz = (on: boolean, bad: boolean) => {
  if (on) (bad ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error) : Haptics.selectionAsync()).catch(() => {});
};

export const useGame = create<State>()(persist((set, get) => {
  const place = (i: number, d: number) => {
    const { game: g, haptics } = get();
    if (!g || g.done || i < 0 || i > 80) return;
    const { puzzle, solution } = PUZZLES[g.puzzle];
    if (puzzle[i] || g.values[i] === d) return;
    const bad = d !== 0 && d !== solution[i];
    const values = g.values.map((v, j) => (j === i ? d : v));
    const notes = g.notes.map((n, j) => (j === i ? [] : d && !bad && related(i, j) ? n.filter(x => x !== d) : n));
    const done = isSolved(values, solution);
    set({ game: { ...g, values, notes, done, mistakes: g.mistakes + (bad ? 1 : 0), history: [...g.history, snap(g)].slice(-100) } });
    buzz(haptics, bad);
    if (done) {
      const s = get();
      const newDaily = g.daily !== null && g.daily === day() && s.lastDaily !== g.daily;
      set({ solved: s.solved + 1, best: s.best === null ? g.seconds : Math.min(s.best, g.seconds),
        ...(newDaily ? { streak: s.lastDaily === day(-1) ? s.streak + 1 : 1, lastDaily: g.daily } : {}) });
    }
  };
  return {
    lang: device in LANGS ? (device as Lang) : 'en', haptics: true, game: null, solved: 0, best: null, streak: 0, lastDaily: null,
    start: (daily = false) => {
      const prev = get().game;
      if (daily && prev?.daily === day()) return;
      const n = daily ? Math.floor(Date.now() / 864e5) % PUZZLES.length : ((prev?.puzzle ?? -1) + 1) % PUZZLES.length;
      set({ game: { puzzle: n, daily: daily ? day() : null, values: [...PUZZLES[n].puzzle], notes: Array.from({ length: 81 }, () => []), history: [], mistakes: 0, seconds: 0, done: false } });
    },
    input: (i, d, noting) => {
      const g = get().game;
      if (!noting) return place(i, d);
      if (!g || g.done || g.values[i]) return;
      const notes = g.notes.map((n, j) => (j !== i ? n : n.includes(d) ? n.filter(x => x !== d) : [...n, d]));
      set({ game: { ...g, notes, history: [...g.history, snap(g)].slice(-100) } });
    },
    erase: i => {
      const g = get().game;
      if (!g || g.done) return;
      if (g.values[i]) place(i, 0);
      else if (g.notes[i]?.length) set({ game: { ...g, notes: g.notes.map((n, j) => (j === i ? [] : n)), history: [...g.history, snap(g)] } });
    },
    undo: () => {
      const g = get().game;
      const last = g?.history.at(-1);
      if (g && last && !g.done) set({ game: { ...g, ...last, history: g.history.slice(0, -1) } });
    },
    hint: sel => {
      const g = get().game;
      if (!g || g.done) return null;
      const s = PUZZLES[g.puzzle].solution;
      const i = sel !== null && g.values[sel] !== s[sel] ? sel : g.values.findIndex((v, j) => v !== s[j]);
      place(i, s[i]);
      return i;
    },
    tick: () => { const g = get().game; if (g && !g.done) set({ game: { ...g, seconds: g.seconds + 1 } }); },
    setLang: lang => set({ lang }),
    toggleHaptics: () => set({ haptics: !get().haptics }),
  };
}, { name: 'numi-v1', storage: createJSONStorage(() => AsyncStorage) }));

export const useT = () => { const l = useGame(s => s.lang); return (k: Key) => translate(l, k); };
export const clock = (s: number) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
