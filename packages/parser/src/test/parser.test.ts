import { describe, expect, it } from 'vitest';
import { checkPattern, parse, type Item } from '../index';

const counts = (text: string) => checkPattern(parse(text)[0].rounds);

const GRANNY = `R1: 3 ch, 2 dc in mr, [2 ch, 3 dc in mr] x3, 2 ch, sl st (12)
R2: sl st, 3 ch, 2 dc in ch-sp, 2 ch, 3 dc in same sp, [1 ch, 3 dc in ch-sp, 2 ch, 3 dc in same sp] x3, 1 ch, sl st (24)
R3: sl st, 3 ch, 2 dc in ch-sp, 2 ch, 3 dc in same sp, 1 ch, 3 dc in ch-sp, 1 ch, [3 dc in ch-sp, 2 ch, 3 dc in same sp, 1 ch, 3 dc in ch-sp, 1 ch] x3, sl st (36)`;

describe('granny square', () => {
    it('counts every round correctly', () => {
        expect(counts(GRANNY).map((r) => r.actual)).toEqual([12, 24, 36]);
        expect(counts(GRANNY).every((r) => r.ok)).toBe(true);
    });

    it('flags a round whose written count is wrong', () => {
        const [r1] = counts(GRANNY.replace('(12)', '(13)'));
        expect(r1).toMatchObject({ ok: false, actual: 12, expected: 13, line: 1 });
    });
});

describe('amigurumi sphere', () => {
    const SPHERE = `R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)`;

    it('uses the previous round for "in each st"', () => {
        expect(counts(SPHERE).map((r) => r.actual)).toEqual([6, 12, 18, 24]);
    });

    it('a wrong round shows on its own line, later rounds still check', () => {
        const res = counts(SPHERE.replace('[sc, inc] x6 (18)', '[sc, inc] x5 (18)'));
        expect(res[2]).toMatchObject({ ok: false, actual: 15, line: 3 });
    });
});

describe('notation variants', () => {
    it('accepts R, Rnd and Round labels in any case', () => {
        const res = counts('r1: 6 sc in mr (6)\nRnd 2: inc in each st (12)\nROUND 3: [sc, inc] x6 (18)');
        expect(res.map((r) => r.number)).toEqual([1, 2, 3]);
        expect(res.every((r) => r.ok)).toBe(true);
    });

    it('treats "sl st" and "slst" the same', () => {
        const a = parse('R1: 6 sc in mr, sl st (6)')[0].rounds[0].items.at(-1);
        const b = parse('R1: 6 sc in mr, slst (6)')[0].rounds[0].items.at(-1);
        expect(a).toEqual(b);
    });

    it('counts nested repeats', () => {
        expect(counts('R1: [[sc, inc] x2, dc] x3 (21)')[0]).toMatchObject({ actual: 21, ok: true });
    });

    it('a round with no written count is not flagged', () => {
        expect(counts('R1: 6 sc in mr')[0]).toMatchObject({ actual: 6, expected: null, ok: true });
    });

    it('a foundation chain counts its chains', () => {
        expect(counts('R0: 25 ch (25)')[0]).toMatchObject({ actual: 25, ok: true });
    });
});

describe('named parts', () => {
    it('reads the part name and how many to make', () => {
        const [part] = parse('Petal (make 5):\nR1: 6 sc in mr (6)\nR2: inc in each st (12)');
        expect(part).toMatchObject({ name: 'Petal', make: 5 });
        expect(part.rounds).toHaveLength(2);
    });

    it('keeps several parts apart', () => {
        const parts = parse('Head:\nR1: 6 sc in mr (6)\n\nArm (make 2):\nR1: 5 sc in mr (5)');
        expect(parts.map((p: { name: string | null; make: number }) => [p.name, p.make])).toEqual([['Head', 1], ['Arm', 2]]);
    });
});

describe('text it cannot read', () => {
    it('plain-English instructions fail with a line number instead of crashing', () => {
        const text = 'Round 1 – Make the centre\n\n1. Make a magic ring.\n2. Chain 3.';
        expect(() => parse(text)).toThrow();
        try { parse(text); } catch (e) {
            expect((e as { location: { start: { line: number } } }).location.start.line).toBe(1);
        }
    });

    it('points at the broken line, not the first one', () => {
        try { parse('R1: 6 sc in mr (6)\nR2: inc in each st (12)\nR3: 6 puff (18)'); throw new Error('parsed'); }
        catch (e) { expect((e as { location: { start: { line: number } } }).location.start.line).toBe(3); }
    });

    // common real-world ways of writing things that the grammar rejects today
    it.each([
        ['chain before number', 'R1: ch 3, 6 sc in mr (6)'],
        ['spaces around the repeat x', 'R1: [sc, inc] x 6 (18)'],
    ])('%s', (_, text) => {
        expect(() => parse(text)).not.toThrow();
    });
});

describe('stitch before number', () => {
    it('"ch 3" counts as a turning chain like "3 ch"', () => {
        expect(counts('R1: ch 3, 2 dc in mr, [ch 2, 3 dc in mr] x3, ch 2, sl st (12)')[0]).toMatchObject({ actual: 12, ok: true });
    });
    it('"sc 6 in mr" works like "6 sc in mr"', () => {
        expect(counts('R1: sc 6 in mr (6)')[0]).toMatchObject({ actual: 6, ok: true });
    });
});
describe('new stitches', () => {
    it('counts treble like any stitch, 4 ch as the first tr', () => {
        expect(counts('R1: 4 ch, 15 tr in mr, sl st (16)')[0]).toMatchObject({ actual: 16, ok: true });
    });
    it('skip makes no stitch', () => {
        expect(counts('R1: 1 ch, [sc, 3 ch, sk 1] x6, sl st (6)')[0]).toMatchObject({ actual: 6, ok: true });
    });
    it('reads back and front loop only without changing the count', () => {
        const [a] = parse('R1: sc in each st in blo (24)')[0].rounds[0].items;
        expect(a).toMatchObject({ stitch: 'sc', loop: 'back' });
        expect(parse('R1: blo sc in each st')[0].rounds[0].items[0]).toMatchObject({ loop: 'back' });
        expect(parse('R1: [sc, inc] x6 in front loops only (18)')[0].rounds[0].items[0]).toMatchObject({ loop: 'front' });
    });
    it('reads sc2tog, dc2tog and invdec as dec', () => {
        expect(counts('R1: 6 sc in mr (6)\nR2: [sc, sc2tog] x2 (4)')[1]).toMatchObject({ actual: 4, ok: true });
        expect(parse('R1: invdec x6')[0].rounds[0].items[0]).toMatchObject({ stitch: 'dec', count: 6 });
        expect(parse('R1: [dc, dc2tog] x4')[0].rounds[0].items[0]).toMatchObject({ kind: 'repeat' });
    });
    it('still reads dc and dec correctly after the new words', () => {
        expect(parse('R1: 3 dc, dec, sc')[0].rounds[0].items.map((i: Item) => i.kind === 'stitch' && i.stitch)).toEqual(['dc', 'dec', 'sc']);
    });
});