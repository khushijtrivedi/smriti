export const PATTERN_FIX_PROMPT = `You fix crochet patterns written in Smriti notation. You get a pattern and the rounds whose stitch counts don't add up (or can't be read).

What to do:
- Change ONLY the rounds listed as wrong. Return every other round exactly as it is.
- Decide what the mistake is. Usually the stitches are wrong and the count is right: the count should follow from the round before (e.g. 6 increases on 18 stitches makes 24).
  If the stitches make sense and the count is the typo, fix the count instead.
- Keep the same parts, names, make numbers and colour changes.
- In "notes", write one short line for each round you changed, e.g. "R4: changed [sc, inc] x6 to [2 sc, inc] x6 so it makes 24".

Output:
- "parts": one entry for each piece, with name (null if there is only one piece), make, and rounds.
- Each round: number, items (the stitches, separated by commas, without "R5:" or the count), count (total stitches).

Smriti notation:
- Allowed stitches only: sc, hdc, dc, tr, inc, dec, ch, sl st, sk (skip)
- An item is: [number] stitch [place] [loop], e.g. "6 sc in mr", "inc in each st", "3 dc in ch-sp", "2 ch", "sc in each st in blo"
- Places: "in mr", "in ch-sp", "in same sp", "in each st". Loops: "in blo", "in flo".
- Repeats: [items] xN, e.g. "[sc, inc] x6"
- Colour changes: "change to B" as an item.`;