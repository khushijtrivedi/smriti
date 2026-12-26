import { Matrix4, Vector2, Vector3 } from "three";
import { expandItems, isFoundation, roundColors, turningChain } from "@smriti/parser";
import type { Item, Round, RoundCheck, StitchName } from "@smriti/parser";
import type { PlacedStitch } from "./type";

const W = 0.32; // stitch width
const H = 0.3; // height of one sc
const HEIGHT: Record<StitchName, number> = {
  sc: 1,
  hdc: 1.5,
  dc: 2,
  tr: 3,
  inc: 1,
  dec: 1,
  slst: 0.4,
  ch: 0.5,
  sk: 0,
};
const REAL: StitchName[] = ["sc", "hdc", "dc", "tr"];

interface Loop {
  instr: number;
  kind: StitchName;
}

// every stitch that ends up on top of a round: which instruction made it, and how tall it is
function loopsOf(round: Round, prev: number): Loop[] {
  // a starting chain (R0) is just chains, not a turning chain standing in for a dc
  if (isFoundation(round)) return expandItems(round.items, prev).map((kind, instr) => ({ instr, kind }));
  const instr = expandItems(round.items, prev);
  const loops: Loop[] = [];
  let i = 0;
  while (instr[i] === "slst") {
    loops.push({ instr: i, kind: "slst" });
    i++;
  }
  if (instr[i] === "ch") {
    const turn = turningChain(round);
    if (turn) loops.push({ instr: i, kind: turn === 2 ? "hdc" : turn === 3 ? "dc" : "tr" });
    while (instr[i] === "ch") i++;
  }
  let last: StitchName | null = null;
  for (; i < instr.length; i++) {
    const st = instr[i];
    if (REAL.includes(st)) {
      last = st;
      loops.push({ instr: i, kind: st });
    } else if (st === "inc" || st === "dec") {
      // inc/dec are worked in the stitch around them
      const kind = last ?? instr.slice(i).find((s) => REAL.includes(s)) ?? "sc";
      loops.push({ instr: i, kind });
      if (st === "inc") loops.push({ instr: i, kind });
    } else if (st !== "sk") {
      loops.push({ instr: i, kind: st });
    }
  }
  return loops;
}

function stitchMatrix(
  t: Vector3,
  u: Vector3,
  width: number,
  height: number,
  pos: Vector3,
): Matrix4 {
  const out = new Vector3().crossVectors(t, u).normalize().multiplyScalar(W);
  return new Matrix4()
    .makeBasis(
      t.clone().multiplyScalar(width),
      u.clone().multiplyScalar(height),
      out,
    )
    .setPosition(pos);
}

// n evenly spaced points along a closed outline, with the direction of travel
function sample(outline: Vector2[], n: number) {
  const seg = outline.map((p, i) =>
    p.distanceTo(outline[(i + 1) % outline.length]),
  );
  const total = seg.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, j) => {
    let s = ((j + 0.5) / n) * total;
    let i = 0;
    while (i < seg.length - 1 && s > seg[i]) s -= seg[i++];
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    return {
      p: a.clone().lerp(b, seg[i] ? s / seg[i] : 0),
      t: b.clone().sub(a).normalize(),
      w: total / n,
    };
  });
}

// worked around a starting chain: a flat piece (petal, leaf)
function placeFlat(rounds: Round[], checks: RoundCheck[]) {
  const N = checks[0].actual;
  const L = N * W;
  // u runs along the chain, v across it
  const raw: {
    round: number;
    instr: number;
    at: Vector2;
    t: Vector2;
    n: Vector2;
    h: number;
    w: number;
  }[] = [];
  for (let k = 0; k < N; k++)
    raw.push({
      round: 0,
      instr: k,
      at: new Vector2((k + 0.5) * W, 0),
      t: new Vector2(1, 0),
      n: new Vector2(0, 1),
      h: H * HEIGHT.ch,
      w: W,
    });

  // the chain as a thin loop: up one side, back down the other
  let outline = Array.from({ length: 240 }, (_, i) => {
    const th = Math.PI - (i / 240) * 2 * Math.PI;
    return new Vector2(L / 2 + (L / 2) * Math.cos(th), 0.04 * Math.sin(th));
  });
  rounds.slice(1).forEach((round, ri) => {
    const i = ri + 1;
    const loops = loopsOf(round, checks[i - 1].actual);
    const pts = sample(outline, loops.length);
    outline = loops.map((lp, j) => {
      const { p, t, w } = pts[j];
      const n = new Vector2(-t.y, t.x);
      const h = H * HEIGHT[lp.kind];
      raw.push({
        round: i,
        instr: lp.instr,
        at: p.clone().addScaledVector(n, h / 2),
        t,
        n,
        h,
        w,
      });
      return p.clone().addScaledVector(n, h);
    });
  });

  // stand it up: chain along y, starting at 0, centred on x
  const xs = raw.map((s) => s.at.y),
    ys = raw.map((s) => s.at.x);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const minY = Math.min(...ys);
  const stitches: PlacedStitch[] = raw.map((s) => ({
    round: s.round,
    instr: s.instr,
    matrix: stitchMatrix(
      new Vector3(s.t.y, s.t.x, 0),
      new Vector3(s.n.y, s.n.x, 0),
      Math.max(s.w, 0.1) * 1.02,
      s.h * 1.08,
      new Vector3(s.at.y - cx, s.at.x - minY, 0),
    ),
  }));
  return {
    stitches,
    height: Math.max(...ys) - minY,
    radius: (Math.max(...xs) - Math.min(...xs)) / 2,
    flat: true,
  };
}

// worked in the round from a magic ring: a cup / ball
function placeRound(rounds: Round[], checks: RoundCheck[]) {
  const loopsPer = rounds.map((round, i) =>
    loopsOf(round, checks[i - 1]?.actual ?? 0),
  );
  const prof = [{ r: 0, y: 0 }];
  for (const loops of loopsPer) {
    const p = prof[prof.length - 1];
    const r = (loops.length * W) / (2 * Math.PI);
    const h =
      H *
      1.25 *
      (loops.reduce((a, l) => a + HEIGHT[l.kind], 0) /
        Math.max(loops.length, 1));
    const dr = r - p.r;
    prof.push({
      r,
      y: p.y + Math.sqrt(Math.max(h * h - dr * dr, 0.12 * h * h)),
    });
  }
  const stitches: PlacedStitch[] = [];
  loopsPer.forEach((loops, i) => {
    const a = prof[i],
      b = prof[i + 1];
    const rm = (a.r + b.r) / 2,
      ym = (a.y + b.y) / 2;
    const len = Math.hypot(b.r - a.r, b.y - a.y);
    const ur = (b.r - a.r) / len,
      uy = (b.y - a.y) / len;
    const sx = Math.max((2 * Math.PI * rm) / loops.length, 0.12) * 1.02;
    loops.forEach((lp, k) => {
      const phi = (2 * Math.PI * (k + 0.5 * (i % 2))) / loops.length;
      const c = Math.cos(phi),
        s = Math.sin(phi);
      stitches.push({
        round: i,
        instr: lp.instr,
        matrix: stitchMatrix(
          new Vector3(s, 0, -c),
          new Vector3(ur * c, uy, ur * s),
          sx,
          len * 1.08,
          new Vector3(rm * c, ym, rm * s),
        ),
      });
    });
  });
  const widest = Math.max(0, ...loopsPer.map((l) => l.length));
  return {
    stitches,
    height: prof[prof.length - 1].y,
    radius: (widest * W) / (2 * Math.PI),
    flat: false,
  };
}

// runs of 2+ ch are corners; a single ch between groups stays on the side
function cornerRuns(loops: Loop[]): [number, number][] {
  const corners: [number, number][] = [];
  for (let k = 0; k < loops.length; k++) {
    let e = k;
    while (loops[k].kind === "ch" && e + 1 < loops.length && loops[e + 1].kind === "ch") e++;
    if (e > k) corners.push([k, e]);
    k = e;
  }
  return corners;
}

// n corners around the centre, each side r away from it (n = 4 gives the same square as before)
function polygon(n: number, r: number): Vector2[] {
  const R = r / Math.cos(Math.PI / n);
  return Array.from({ length: n }, (_, k) => {
    const a = -Math.PI / 2 - Math.PI / n + (k * 2 * Math.PI) / n;
    return new Vector2(R * Math.cos(a), R * Math.sin(a));
  });
}

// how many corners the piece has: 4 for a granny square, 6 for a hexagon, 0 if none
function cornerCount(rounds: Round[], checks: RoundCheck[]): number {
  return Math.max(0, ...rounds.map((round, i) => cornerRuns(loopsOf(round, checks[i - 1]?.actual ?? 0)).length));
}

function placeSquare(rounds: Round[], checks: RoundCheck[], N: number) {
  const raw: {
    round: number;
    instr: number;
    at: Vector2;
    t: Vector2;
    n: Vector2;
    h: number;
    w: number;
  }[] = [];
  let r = 0.15; // half the width of the square the next round is worked around
  rounds.forEach((round, i) => {
    const loops = loopsOf(round, checks[i - 1]?.actual ?? 0);
    const h = H * Math.max(HEIGHT.slst, ...loops.map((l) => HEIGHT[l.kind]));
    // ch and sl st are made where the yarn is, at the top of the round; other stitches grow up from the bottom
    const push = (
      lp: Loop,
      p: Vector2,
      t: Vector2,
      w: number,
      lh: number,
      top = h,
    ) => {
      const n = new Vector2(t.y, -t.x); // points outward
      const off =
        lp.kind === "ch" || lp.kind === "slst" ? top - lh / 2 : lh / 2;
      raw.push({
        round: i,
        instr: lp.instr,
        at: p.clone().addScaledVector(n, off),
        t,
        n,
        h: lh,
        w,
      });
    };

    const corners = cornerRuns(loops);
    const pts = polygon(N, r);
    if (corners.length !== N) {
      sample(pts, loops.length).forEach(({ p, t, w }, k) => push(loops[k], p, t, w, h));
    } else {
      // side k ends at corner k; the stitches before the first corner join the last ones as side 0
      const sides = pts.map((_, k) =>
        k === 0
          ? [...loops.slice(corners[N - 1][1] + 1), ...loops.slice(0, corners[0][0])]
          : loops.slice(corners[k - 1][1] + 1, corners[k][0]),
      );
      sides.forEach((side, k) => {
        const a = pts[k],
          b = pts[(k + 1) % N];
        const t = b.clone().sub(a).normalize();
        const w = a.distanceTo(b) / Math.max(side.length, 1);
        side.forEach((lp, j) => push(lp, a.clone().lerp(b, (j + 0.5) / side.length), t, w, H * HEIGHT[lp.kind]));

        // the corner chain sits on the corner, turned to face outward
        const [s, e] = corners[k];
        const d = b.clone().normalize();
        const ct = new Vector2(-d.y, d.x);
        loops
          .slice(s, e + 1)
          .forEach((lp, j) =>
            push(lp, b.clone().addScaledVector(ct, (j - (e - s) / 2) * W * 0.6), ct, W * 0.6, H * HEIGHT.ch, h / Math.cos(Math.PI / N)),
          );
      });
    }
    r += h;
  });

  // same framing as placeFlat: centred on x, bottom at y = 0
  const stitches: PlacedStitch[] = raw.map((s) => ({
    round: s.round,
    instr: s.instr,
    matrix: stitchMatrix(
      new Vector3(s.t.x, s.t.y, 0),
      new Vector3(s.n.x, s.n.y, 0),
      Math.max(s.w, 0.1) * 1.02,
      s.h * 1.08,
      new Vector3(s.at.x, s.at.y + r, 0),
    ),
  }));
  return { stitches, height: 2 * r, radius: r, flat: true };
}

const intoRing = (items: Item[]): boolean =>
  items.some((it) => (it.kind === "repeat" ? intoRing(it.items) : it.kind === "stitch" && it.place === "magic-ring"));

function layout(rounds: Round[], checks: RoundCheck[]) {
  const corners = cornerCount(rounds, checks);
  if (corners >= 3 && corners <= 8) return placeSquare(rounds, checks, corners);
  if (rounds[0] && isFoundation(rounds[0]) && !intoRing(rounds[1]?.items ?? [])) return placeFlat(rounds, checks);
  return placeRound(rounds, checks);
}
export function placeStitches(rounds: Round[], checks: RoundCheck[]) {
  const placed = layout(rounds, checks);
  // every stitch gets the yarn colour it was made in ("change to B" carries on until the next change)
  const colors = roundColors(rounds, rounds.map((_, i) => checks[i - 1]?.actual ?? 0));
  return { ...placed, stitches: placed.stitches.map((s) => ({ ...s, color: colors[s.round]?.[s.instr] ?? "A" })) };
}