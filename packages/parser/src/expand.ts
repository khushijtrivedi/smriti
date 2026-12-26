import type { Color, Item, Round, StitchName } from './type.js';

export function expandItems(items: Item[], prev: number): StitchName[] {
  return items.flatMap((item) => {
    if (item.kind === 'color') return [];
    if (item.kind === 'repeat') {
      return Array.from({ length: item.times }, () => expandItems(item.items, prev)).flat();
    }
    const n = item.place === 'each' ? prev : item.count;
    return Array<StitchName>(n).fill(item.stitch);
  });
}

// the yarn colour of each instruction expandItems gives, starting in `start`; also the colour it ends in
export function expandColors(items: Item[], prev: number, start: Color): { colors: Color[]; end: Color } {
  let color = start;
  const colors: Color[] = [];
  const walk = (list: Item[]) => {
    for (const item of list) {
      if (item.kind === 'color') color = item.color;
      else if (item.kind === 'repeat') for (let t = 0; t < item.times; t++) walk(item.items);
      else colors.push(...Array<Color>(item.place === 'each' ? prev : item.count).fill(color));
    }
  };
  walk(items);
  return { colors, end: color };
}

// colours for every round of a part: a colour carries on into the next rounds until it's changed
export function roundColors(rounds: Round[], prevCounts: number[]): Color[][] {
  let color: Color = 'A';
  return rounds.map((round, i) => {
    const { colors, end } = expandColors(round.items, prevCounts[i] ?? 0, color);
    color = end;
    return colors;
  });
}