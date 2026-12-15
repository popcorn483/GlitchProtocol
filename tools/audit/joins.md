# Wall joins and floating pieces (v323)

Measured on the built school, not the plans: `joins/rec.js` is an init script that records every piece added to any
`BC.Builder` during the build (an oriented box per piece, its colour, material and faces). `joins/lt5.py JS` loads the game with
it and runs a script against the record (set `OUTF` to write the result to a file); it serves the repo through the
session helper `serve.attach` (any static server that maps http://game.local/ to the repo will do).

- `joins/aud.js` - wall pieces (upright, over 1 m tall, under 0.8 m thick) with nothing under them, nothing at either end and
  nothing against either face (floating), or held at one end only (hanging); and trim strips (under 0.5 m tall) with runs of
  0.9 m or more touching nothing.
- `joins/aud5.js` - gaps between wall pieces in line (up to 0.4 m), sorted as `through` (a sight line square through the gap
  meets nothing for 0.8 m past each face), `notch` (open on one face), `deep` or `closed`; and for each open one the filler
  pieces - the core, and the plaster skin on each face where the wall has one - written to `data/joins.js`.

To regenerate after a change to the walls: empty `BC.JOINS` in `data/joins.js`, run `aud5.js`, and write its `fill` list back
(see the header of `data/joins.js` for the row format). Run `aud5.js` again with the joins in: only `closed` pockets should be left.

v323 results: 166 see-through slits (mostly 2-5 cm, beside door heads; a few 10-30 cm, and a 12 cm one in Portora House's
stone) - door heads now carried to the wall each side in js/world.js (`lintelReach`), the rest closed by 188 join pieces.

- `joins/zf.js` (v324) - faces that flicker: every face of every box-like piece, grouped by plane (within 1.5 mm), overlapping
  faces facing the same way with a different colour or material. The record is taken before `BC.unfightAll` parts faces laid
  flush (signs on walls and so on), so flush fittings show up here and are fine; look at what is left on stairs, floors and walls.
