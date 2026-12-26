Pattern
  = __ parts:Parts __ { return parts; }

// Either named parts ("Petal (make 5):" + rounds), or plain rounds as one part
Parts
  = head:Part tail:(Nl p:Part { return p; })* { return [head, ...tail]; }
  / rounds:Rounds { return [{ name: null, make: 1, rounds }]; }

Part
  = h:Heading Nl rounds:Rounds { return { name: h.name, make: h.make, rounds }; }

Heading
  = name:$[^:\r\n(]+ make:Make? _ ":" _ { return { name: name.trim(), make: make ?? 1 }; }

Make = "(" _ "make"i _ n:Integer _ ")" _ { return n; }

Rounds
  = head:Round tail:(Nl r:Round { return r; })* { return [head, ...tail]; }

Round
  = RoundLabel n:Integer _ ":" _ items:ItemList _ count:Count? _ {
      return { number: n, items, count: count ?? null, line: location().start.line };
    }

RoundLabel = ("Round"i / "Rnd"i / "R"i) _

ItemList
  = head:Item tail:(_ "," _ i:Item { return i; })* { return [head, ...tail]; }

Item = Repeat / ColorChange / Stitches

Repeat
  = "[" _ items:ItemList _ "]" _ "x"i _ times:Integer loop:(_ l:LoopOnly { return l; })? {
      return { kind: 'repeat', items, times, loop: loop ?? null };
    }

Stitches
  = n:(v:Integer _ { return v; })? pre:(l:LoopOnly _ { return l; })? stitch:Stitch _ after:(v:Integer _ { return v; })? place:Place? post:(l:LoopOnly _ { return l; })? times:(_ "x"i _ t:Integer { return t; })? {
      return { kind: 'stitch', stitch, count: (n ?? after ?? 1) * (times ?? 1), place: place ?? null, loop: pre ?? post ?? null };
    }

Stitch
  = ("sl st"i / "slst"i) { return 'slst'; }
  / ("sc2tog"i / "hdc2tog"i / "dc2tog"i / "invdec"i) { return 'dec'; }
  / "hdc"i { return 'hdc'; }
  / "sc"i  { return 'sc'; }
  / "dc"i  { return 'dc'; }
  / "tr"i  { return 'tr'; }
  / "inc"i { return 'inc'; }
  / "dec"i { return 'dec'; }
  / "ch"i  { return 'ch'; }
  / ("skip"i / "sk"i) { return 'sk'; }

// "change to B": the yarn colour from here on (A is the colour you start with, up to 6: A-F)
ColorChange
  = ("change to"i / "colour"i / "color"i) _ c:$[A-Fa-f] ![A-Za-z] { return { kind: 'color', color: c.toUpperCase() }; }

// back / front loop only: "sc in blo", "blo sc", "in back loop only"
LoopOnly
  = ("in"i _)? ("blo"i / "back loop"i "s"i? (_ "only"i)?) { return 'back'; }
  / ("in"i _)? ("flo"i / "front loop"i "s"i? (_ "only"i)?) { return 'front'; }

Place
  = "in"i _ ("magic ring"i / "mr"i) _ { return 'magic-ring'; }
  / "in"i _ ("each st"i / "each stitch"i) _ { return 'each'; }
  / "in"i _ "same"i _ ("sp"i / "space"i) _ { return 'same-space'; }
  / "in"i _ ("ch-sp"i / "ch sp"i / "corner sp"i / "corner space"i) _ { return 'space'; }

Count = "(" _ n:Integer _ ")" { return n; }

Integer = d:$[0-9]+ { return parseInt(d, 10); }

_  = [ \t]*
__ = [ \t\r\n]*
Nl = ([ \t]* [\r\n])+ [ \t]*