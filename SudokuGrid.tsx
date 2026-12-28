import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { C } from '../constants/theme';
import { col, PUZZLES, related, row } from '../engine/sudoku';
import { Game } from '../store/game';

export function SudokuGrid({ game, selected, onSelect }: { game: Game; selected: number | null; onSelect: (i: number) => void }) {
  const { width } = useWindowDimensions();
  const size = Math.floor((Math.min(width, 520) - 36) / 9);
  const { puzzle, solution } = PUZZLES[game.puzzle];
  const digit = selected === null ? 0 : game.values[selected];
  return (
    <View style={[s.grid, { width: size * 9 + 4 }]}>
      {game.values.map((v, i) => {
        const bg = i === selected ? '#C3D6BB' : v && v === digit ? C.selected : selected !== null && related(i, selected) ? C.highlight : C.surface;
        return (
          <Pressable key={i} accessibilityLabel={`${row(i)+1}, ${col(i)+1}: ${v || ''}`} onPress={() => onSelect(i)}
            style={[s.cell, { width: size, height: size, backgroundColor: v && v !== solution[i] ? C.error : bg },
              col(i) % 3 === 2 && col(i) !== 8 && s.right, row(i) % 3 === 2 && row(i) !== 8 && s.bottom]}>
            {v ? <Text allowFontScaling={false} style={{ fontSize: size * 0.56, color: C.primary, fontWeight: puzzle[i] ? '700' : '300' }}>{v}</Text>
              : <View style={s.notes}>{[1,2,3,4,5,6,7,8,9].map(n => (
                <Text key={n} allowFontScaling={false} style={[s.note, { fontSize: size * 0.22 }]}>{game.notes[i].includes(n) ? n : ''}</Text>
              ))}</View>}
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  grid: { direction: 'ltr', flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', borderWidth: 2, borderColor: C.primary },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: C.sage },
  right: { borderRightWidth: 2, borderRightColor: C.primary },
  bottom: { borderBottomWidth: 2, borderBottomColor: C.primary },
  notes: { width: '100%', height: '100%', flexDirection: 'row', flexWrap: 'wrap' },
  note: { width: '33.33%', height: '33.33%', textAlign: 'center', color: C.sage },
});
