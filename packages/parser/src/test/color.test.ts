import { describe, expect, it } from 'vitest';
import { checkPattern, parse, roundColors, expandColors, type Item } from '../index';

const part = (text: string) => parse(text)[0];
const counts = (text: string) => checkPattern(part(text).rounds);
const colorsOf = (text: string) => {
    const p = part(text);
    const checks = checkPattern(p.rounds);
    return roundColors(p.rounds, p.rounds.map((_: unknown, i: number) => checks[i - 1]?.actual ?? 0));
};

describe('colour changes', () => {
    it('reads "change to B" without changing the stitch count', () => {
        expect(counts('R1: 6 sc in mr (6)\nR2: change to B, inc in each st (12)')[1]).toMatchObject({ actual: 12, ok: true });
        expect(part('R1: change to b, 6 sc in mr').rounds[0].items[0]).toMatchObject({ kind: 'color', color: 'B' });
    });

    it('also reads "color C" and "colour D"', () => {
        const items: Item[] = part('R1: color C, 3 sc, colour D, 3 sc (6)').rounds[0].items;
        expect(items.filter((i) => i.kind === 'color').map((i) => i.kind === 'color' && i.color)).toEqual(['C', 'D']);
    });

    it('starts in A and keeps a colour into the next rounds until it changes', () => {
        const c = colorsOf('R1: 6 sc in mr (6)\nR2: change to B, inc in each st (12)\nR3: [sc, inc] x6 (18)\nR4: change to A, sc in each st (18)');
        expect(c[0]).toEqual(Array(6).fill('A'));
        expect(c[1]).toEqual(Array(6).fill('B')); // 6 instructions: inc in each of 6 st
        expect(c[2]).toEqual(Array(12).fill('B')); // 12 instructions: 6 sc + 6 inc
        expect(new Set(c[3])).toEqual(new Set(['A']));
    });

    it('changes colour in the middle of a round', () => {
        const { colors, end } = expandColors(part('R1: 3 sc, change to B, 3 sc').rounds[0].items, 0, 'A');
        expect(colors).toEqual(['A', 'A', 'A', 'B', 'B', 'B']);
        expect(end).toBe('B');
    });

    it('stripes inside a repeat', () => {
        const { colors } = expandColors(part('R1: [change to B, 2 sc, change to A, 2 sc] x2').rounds[0].items, 0, 'A');
        expect(colors).toEqual(['B', 'B', 'A', 'A', 'B', 'B', 'A', 'A']);
    });

    it('still sees a turning chain after a colour change', () => {
        expect(counts('R1: change to B, 3 ch, 11 dc in mr, sl st (12)')[0]).toMatchObject({ actual: 12, ok: true });
    });

    it('only allows 6 colours, A to F', () => {
        expect(() => parse('R1: change to G, 6 sc in mr')).toThrow();
    });

    it('does not mistake words starting with a colour letter', () => {
        expect(() => parse('R1: change to Blue, 6 sc in mr')).toThrow();
    });
});