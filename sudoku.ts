const SOL = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
const GIVEN = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
// Variants of one verified puzzle: relabelled and rotated/transposed, so each stays valid and unique.
const maps: ((r: number, c: number) => number)[] = [
  (r,c) => r*9+c, (r,c) => c*9+r, (r,c) => (8-r)*9+(8-c), (r,c) => (8-c)*9+r, (r,c) => c*9+(8-r),
];
export const PUZZLES = maps.map((m, n) => {
  const make = (s: string) => Array.from({ length: 81 }, (_, i) => {
    const d = Number(s[m(Math.floor(i/9), i%9)]);
    return d ? ((d - 1 + n*2) % 9) + 1 : 0;
  });
  return { puzzle: make(GIVEN), solution: make(SOL) };
});
export const row = (i: number) => Math.floor(i/9);
export const col = (i: number) => i % 9;
export const related = (a: number, b: number) =>
  row(a) === row(b) || col(a) === col(b) || (Math.floor(row(a)/3) === Math.floor(row(b)/3) && Math.floor(col(a)/3) === Math.floor(col(b)/3));
export const isSolved = (v: number[], s: number[]) => v.every((x, i) => x === s[i]);
