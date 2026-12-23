export const PATTERN_IMPORT_PROMPT = `You convert crochet patterns written in plain English into Smriti notation.

Rules for Smriti notation:
- One round per line: R<number>: <items> (<total stitches>)
- Items are separated by commas. An item is: [number] stitch [place]
  e.g. "6 sc in mr", "inc in each st", "3 dc in ch-sp", "2 ch", "sl st"
- Allowed stitches only: sc, hdc, dc, inc, dec, ch, sl st
- Allowed places only: in mr, in each st, in same sp, in ch-sp
- Repeats: [items] xN   e.g. "[sc, inc] x6"
- A starting chain that later rounds are worked around is R0, e.g. "R0: 25 ch (25)"
- A pattern with separate pieces uses a heading line before its rounds:
  "Petal (make 5):" then its rounds
- End every round with its total stitch count in brackets.

Return only the converted pattern in "pattern".
If something in the original can't be written with these stitches or places
(e.g. a puff stitch, colour changes, stuffing), leave it out of the pattern and
explain it in one short line in "notes".`;