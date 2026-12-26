export const PATTERN_IMPORT_PROMPT = `You convert crochet patterns written in plain English into Smriti notation.

Rules for Smriti notation:
- One round per line: R<number>: <items> (<total stitches>)
- Items are separated by commas. An item is: [number] stitch [place] [loop]
  e.g. "6 sc in mr", "inc in each st", "3 dc in ch-sp", "2 ch", "sl st", "sc in each st in blo"
- Allowed stitches only: sc, hdc, dc, tr, inc, dec, ch, sl st, sk (skip)
- Write any two-together decrease (sc2tog, invdec, dc2tog) as dec
- Allowed places only: in mr, in each st, in same sp, in ch-sp
- Back or front loop only: add "in blo" or "in flo" after the stitch, e.g. "sc in each st in blo"
- Repeats: [items] xN   e.g. "[sc, inc] x6"
- A starting chain that later rounds are worked around is R0, e.g. "R0: 25 ch (25)"
- A pattern with separate pieces uses a heading line before its rounds:
  "Petal (make 5):" then its rounds
- Colour changes: write "change to B" as an item where the colour changes, e.g. "R5: change to B, sc in each st (24)".
  The pattern starts in colour A. Use letters A to F (at most 6 colours), in the order the colours first appear.
- End every round with its total stitch count in brackets.

Return only the converted pattern in "pattern".
If the pattern changes colour, say in "notes" which real colour each letter is (e.g. "A = yellow, B = black").
If something in the original can't be written with these stitches or places
(e.g. a puff stitch, post stitches, stuffing), leave it out of the pattern and
explain it in one short line in "notes".`;