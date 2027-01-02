// Ready-made patterns anyone can open in 3D, no sign-in needed.
// Each one is hand-checked: every stitch count matches.
export interface Sample {
    slug: string;
    name: string;
    about: string;
    /** The pattern as people write it online. The AI import turned this into `text`. */
    original?: string;
    text: string;
}

export const SAMPLES: Sample[] = [
    {
        slug: 'rainbow-coaster',
        name: 'Rainbow coaster',
        about: 'Flat circle, a new colour every round',
        text: `R1: 8 hdc in mr, sl st (8)
R2: change to B, inc in each st, sl st (16)
R3: change to C, [hdc, inc] x8, sl st (24)
R4: change to D, [2 hdc, inc] x8, sl st (32)
R5: change to E, [3 hdc, inc] x8, sl st (40)
R6: change to F, sc in each st, sl st (40)`,
    },
    {
        slug: 'granny-square',
        name: 'Granny square',
        about: 'Four colours, corners and chain spaces',
        text: `R1: 3 ch, 2 dc in mr, 2 ch, [3 dc in mr, 2 ch] x3, sl st (12)
R2: change to B, sl st, 3 ch, 2 dc in ch-sp, 2 ch, 3 dc in same sp, [1 ch, 3 dc in ch-sp, 2 ch, 3 dc in same sp] x3, 1 ch, sl st (24)
R3: change to C, sl st, 3 ch, 2 dc in ch-sp, 2 ch, 3 dc in same sp, 1 ch, 3 dc in ch-sp, 1 ch, [3 dc in ch-sp, 2 ch, 3 dc in same sp, 1 ch, 3 dc in ch-sp, 1 ch] x3, sl st (36)
R4: change to A, sl st, 3 ch, 2 dc in ch-sp, 2 ch, 3 dc in same sp, [1 ch, 3 dc in ch-sp] x2, 1 ch, [3 dc in ch-sp, 2 ch, 3 dc in same sp, [1 ch, 3 dc in ch-sp] x2, 1 ch] x3, sl st (48)`,
    },
    {
        slug: 'marigold',
        name: 'Marigold',
        about: 'Layered petals in front and back loops',
        text: `R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sl st, 2 ch, dc in same sp, 2 ch, sl st] x12 in flo (12)
R4: [sc, inc] x6 in blo (18)
R5: change to B, [sl st, 3 ch, 2 tr in same sp, 3 ch, sl st] x18 in flo (36)
R6: [2 sc, inc] x6 in blo (24)
R7: [sl st, 3 ch, 3 tr in same sp, 3 ch, sl st] x24 in flo (72)`,
    },
    {
        slug: 'bumble-bee',
        name: 'Bumble bee',
        about: 'Stripes, a colour change mid-round, and wings',
        text: `Body:
R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)
R5: change to B, sc in each st (24)
R6: sc in each st (24)
R7: change to A, sc in each st (24)
R8: sc in each st (24)
R9: change to B, sc in each st (24)
R10: sc in each st (24)
R11: change to A, 12 sc, change to B, 12 sc (24)
R12: change to A, [2 sc, dec] x6 (18)
R13: [sc, dec] x6 (12)
R14: [dec] x6 (6)

Wing (make 2):
R1: change to C, 6 sc in mr (6)
R2: inc in each st (12)`,
    },
    {
        slug: 'bunny',
        name: 'Bunny',
        about: 'Head, body, ears, arms and tail',
        text: `Head:
R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)
R5: [3 sc, inc] x6 (30)
R6: sc in each st (30)
R7: sc in each st (30)
R8: sc in each st (30)
R9: sc in each st (30)
R10: sc in each st (30)
R11: [3 sc, dec] x6 (24)
R12: [2 sc, dec] x6 (18)
R13: [sc, dec] x6 (12)
R14: [dec] x6 (6)

Body:
R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)
R5: sc in each st in blo (24)
R6: sc in each st (24)
R7: sc in each st (24)
R8: sc in each st (24)
R9: change to B, sc in each st (24)
R10: sc in each st (24)
R11: sc in each st (24)
R12: [2 sc, dec] x6 (18)
R13: sc in each st (18)
R14: [sc, dec] x6 (12)

Ear (make 2):
R1: 4 sc in mr (4)
R2: [sc, inc] x2 (6)
R3: [sc, inc] x3 (9)
R4: sc in each st (9)
R5: sc in each st (9)
R6: sc in each st (9)
R7: sc in each st (9)
R8: [sc, dec] x3 (6)

Arm (make 2):
R1: 5 sc in mr (5)
R2: sc in each st (5)
R3: sc in each st (5)
R4: sc in each st (5)
R5: sc in each st (5)
R6: sc in each st (5)

Tail:
R1: change to C, 6 sc in mr (6)
R2: inc in each st (12)
R3: sc in each st (12)
R4: [dec] x6 (6)`,
    },
    {
        slug: 'basket',
        name: 'Storage basket',
        about: 'Flat base, straight walls and a colour band',
        text: `R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)
R5: [3 sc, inc] x6 (30)
R6: [4 sc, inc] x6 (36)
R7: sc in each st in blo (36)
R8: sc in each st (36)
R9: sc in each st (36)
R10: sc in each st (36)
R11: sc in each st (36)
R12: sc in each st (36)
R13: change to B, sc in each st (36)
R14: sc in each st (36)
R15: change to A, sc in each st (36)`,
    },
    {
        slug: 'ai-sample',
        name: 'AI sample',
        about: 'A normal written pattern, turned into Smriti format by AI import',
        original: `Simple ball (US terms)
Rnd 1: Make a magic ring, 6 sc in the ring (6)
Rnd 2: 2 sc in each st around (12)
Rnd 3: *sc in next st, 2 sc in next st* repeat around (18)
Rnd 4: *sc in next 2 sts, 2 sc in next st* repeat around (24)
Rnds 5-8: sc in each st around (24)
Rnd 9: *sc in next 2 sts, sc2tog* repeat around (18)
Rnd 10: *sc in next st, sc2tog* repeat around (12)
Stuff the ball.
Rnd 11: sc2tog around (6). Fasten off and close the hole.`,
        text: `R1: 6 sc in mr (6)
R2: inc in each st (12)
R3: [sc, inc] x6 (18)
R4: [2 sc, inc] x6 (24)
R5: sc in each st (24)
R6: sc in each st (24)
R7: sc in each st (24)
R8: sc in each st (24)
R9: [2 sc, dec] x6 (18)
R10: [sc, dec] x6 (12)
R11: [dec] x6 (6)`,
    },
];


export function findSample(slug: string | null): Sample | undefined {
    return SAMPLES.find((s) => s.slug === slug);
}