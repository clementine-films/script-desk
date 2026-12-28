# Script Desk test harness (cloud workspace)

Never touches a live account. Every page gets `window.CF_ACCOUNT_TEST = {auth:'http://127.0.0.1:9099', firestore:'127.0.0.1:8080'}`
before any app code runs, and `cf-account.js` then talks only to the Firebase emulators.

## Set up
```
mkdir -p /home/claude/harness && cp -r design/harness/* /home/claude/harness/ && cd /home/claude/harness
npm init -y && npm i firebase-tools@13 playwright-core      # firebase-tools 13 runs on Java 21
cp /home/claude/script-desk/firestore.rules firestore.rules  # the one merged rule set (Script Desk, Shot Plot and The Grove)
cp firestore.rules rules.new && git -C /home/claude/script-desk show 0bbad95:firestore.rules > rules.old   # for p8team
python3 gen.py && pip install reportlab && python3 gen7.py    # sample scripts into samples/ (gen7: TV, multi-cam, play, PDFs, FDX)
bash up.sh                                                   # emulators (auth 9099, firestore 8080), Script Desk on :8001, The Grove on :8000
```
Chrome is `/usr/bin/google-chrome`. `W` and `HH` set the window (`W=390 HH=844` is a phone, `W=1024 HH=1366` an iPad).

## Accounts
Tests make fresh emulator accounts as they go (`signUp` in `lib.mjs`): an Owner (Arsh Dhillon) and, for team tests, an Editor
(Max Reyes) added to the project through the emulator's admin access. `lib.mjs` also has `signIn`, `importText`, `selectWords`.

## Samples (`gen.py`)
- `low-tide-motel.fountain`: film; an intercut at scene 4, a montage heading at 9, a flashback, a minor (Teddy, 12) and a prop revolver.
- `low-tide-motel-blue.fountain`: its Blue revision: cuts scene 6, adds 7A, changes 13.
- `long-haul.fountain`: about 110 pages, for speed (`perf.mjs` adds 3,330 drawn strokes and 260 highlights).
The audit's own samples (sd-audit/samples, with Harbor Line, Corner Booth and The Lighthouse Keepers) go in `samples/` too when available.

## Tests (Prompt 1, Dec 21 2026)
`./reg.sh` runs all of them at 1440, 1280, 390 and iPad size and prints one line each.
- `keys.mjs`: every key in the K list from the page, the pop-up, the tag box, a note, a Scene tab field, a dialog, the Breakdown view
  and the welcome screen; the color row; ⌥K's label and Done; the suggested-tag pop-up; Layers and its pin.
- `keys2.mjs`: Tab after a Scene tab change (BD42), scroll rules (BD43, SV51), Tab and Return on rows and names (BD41),
  ⌘P and the rail (PE60), a rebuilt dialog holding still (PE30), the draft review's Escape (AS42).
- `scroll.mjs`: Script / Breakdown keeping their places (SV47, BD54), sticky table headers (BD53), the page redrawing only
  what changed and matching a full redraw (SV50), the line with a typing cursor (U16).
- `settings.mjs`: settings following the account to a second browser, a phone and back, live while both are open; signed out,
  then signing in; NYU per script vs My Default (AS24, BD20).
- `undo-team.mjs`: two signed-in teammates on one script: each Undo is their own, a conflicting step is skipped (O24, SV6).
- `ink.mjs`: the pen at iPad size; `blank.mjs`: a script with no headings and the example; `twice.mjs`: every control touched,
  twice, leave and re-enter, refresh; `topbar.mjs`: Undo reachable at every width; `offline.mjs`: the offline copy (AS21) on
  `localhost:8002`; `perf.mjs`: timings on the 110-page script.

## Tests (Prompt 2, Dec 21 2026)
- `words.mjs`: opens every tab, menu, dialog, export and the Breakdown view in light and dark (and Share signed in), and fails on any
  lowercase word in a title, button, tab, label or column, and on any gray or faded text. Writes `words-tc.txt`, `words-gray.txt`
  and `words-sub.txt` (sentences left on screen, to read over). Also checks an unmatched tag name offers Add “Name” As A Category.
- `fails.mjs`: the example banner (Hide holds after reload), Length refusing junk and Use Measured, a Commenter's plain values,
  and forced failures: save refused (Couldn’t Save To Your Account + Backup), share refused, delete refused.

## Tests (Prompt 3, Dec 21 2026)
`low-tide-motel-num.fountain` (new in `gen.py`): the audit's numbered shape: the intercut at 4 (Kitchen / Room 9: Mara, Theo
O.S., June on the phone), a numbered montage heading at 9 with four times of day, two unnumbered headings inside 12, and 14
for shots across parts.
- `splits.mjs` (1440, 1280, 390): the intercut splitting on import into parts with their own sets, cast and eighths that add up
  to the unsplit length, both parts in the scene list, Breakdown, Locations, Elements, Sides, the scene CSV and what goes to
  The Grove; Edit Split (cast and lines), Remove Split, Split By Set, Intercut ×, each with Undo; the montage as its own scene
  with its times of day, Keep Whole, Break Up Montage from the ⋯ menu; Mark As Scene Heading (parts, never letters; the selected
  line inside dialogue; nothing renumbers in an unnumbered script); Join and Not A Scene Heading carrying everything, Undo exact;
  shot letters across parts (14A, 14B, 14C) and the same in The Grove; needs and permits kept through a set rename; a typed part
  number holding; counts once; stable ids through a refresh and a new draft.
- `words.mjs` now also opens the scene's ⋯ menu and both kinds of Edit Split.

## Tests (Prompt 4, Dec 21 2026)
`lib.mjs` has `goView`, `goExport` and `goSet`, which use the bar on a laptop and the ☰ menu on a phone.
- `p4.mjs` (1440, 1280, 1024, 500, 390): the bar's controls and their order; no sideways scroll at any text size with panels open and
  closed; the draft chip's menu; the phone menu; the edge tabs; one sign-in screen from the welcome, the account button, the account
  dialog, Share and an invite link; the account name (button, tooltip, screen reader, saving as typed, none yet); My Scripts empty,
  with three scripts of three drafts, search, delete, team projects; the kept example, and one kept before the fix; Linked Folder
  hidden where it can't work; read-only links.
- Google sign-in: the trip out to Google from the installed app runs for real. The return leg needs `apis.google.com`, which this
  workspace can't reach, so its two outcomes are played by hand. The live round trip on an iPad is not covered.

## Tests (Prompt 5, Dec 21 2026)
- `p5.mjs` (1440, 1280, 1024, 390): the selection pop-up near the top, middle and bottom with each pane open (one row, never over the words
  or the view bar); note, shot, tag and highlight from it twice; a note, a highlight and a tag on the same words, recolored, opened and
  removed from the card; where a note opens (beside its words, the Notes tab with both panels open, zoomed in far, on a phone), All Notes,
  zoom with three cards open; the view bar and Layers; Script Order / Shooting Order in the scene list; spotted tags one place at a time;
  the shot card, Continuity Notes and Range; the eighths clear of the revision mark; old text boxes as notes. At 1440 also: takes read
  from a linked production's take log, and a Commenter's keys and pop-up.
- `p5ink.mjs` (iPad size): circling words across lines and paragraphs, Keep The Circle, the ink bar folding away.
- `p5team.mjs`: old text boxes in a team project, saved as notes only by who may change them; notes on a read-only link at three sizes.

## Tests (Prompt 6, Dec 21 2026)
New samples: `day-player.fountain` and its Blue revision (a one-scene Waitress who appears again without lines, two spellings of one
mother, a sign, an acronym and words in capitals for the synopses).
- `p6.mjs` (1440, 1280, 1024, 390): the Scene tab's sections (order, what is open, values on the closed lines, every section twice, a
  refresh and a second device); Permits, Approvals, Clearances added, edited, removed and undone, the Print & Export lists as previews
  whose rows open the scene's section, items held in The Grove read-only; one list of safety flags across the NYU switch, Flag… opening
  on what was spotted, Cancel leaving it; Day Players spotted, moved, undone, minors, in the next draft; Elements (sections, scene links,
  previous and next, renaming, category, merging, the tag card's link, Separate This One, stepping on a phone); the Breakdown view's four
  tabs, search, every filter, strip colors; synopses; a script with no scenes; the standard breakdown colors and marks on the page, in
  dark and in the PDFs.
- `p6team.mjs`: a linked production in the emulator taking the copy, answering, and unlinked; Day Players and flags in a team project,
  an Editor's rename, a Commenter reading and stepping without changing anything.
- An element now opens in Elements (`openElement`), not a dialog, and each Breakdown tab is drawn on its own (`[data-bt]`).

Later the same day (Arsh Dhillon's answers), 48 runs in all:
- `minors.mjs` (1440, 1280, 390): Minor on the tag card, the chip menu and Elements for Cast, Day Players and Background; one work permit
  per child on every script (NYU on and off), in each of their scenes, in the lists, after a rename, in the next draft and after a refresh.
- `grovekid.mjs`: the real Grove on :8000 (the-grove cloned beside, see up.sh) on a production that isn't NYU: the child is a minor in its
  cast, the permit is on its Permits page, and what's added or approved there comes back.
- A speaking part is Cast (red): Script Desk no longer suggests Day Player. Visual Effects is a V in a blue diamond.
- Day Players are Featured Extras on screen (Dec 22); the link to The Grove still says Day Players (`wireCat`).

- `slink.mjs` (Dec 23): the Shot List's shots and Script Desk's suggestions, takes by id, a teammate's takes. The Grove on :8000, and the
  versions before both on :8003 (The Grove) and :8004 (Script Desk), from `git worktree add` of the commits before; `NEW=1` skips the old ones.
- `blink.mjs` (Dec 23): a child's work permit as one record, children in Featured Extras and Background, the held list, a permit's type and
  name, flags in both lists; `NYU=1`, `OLD=1` (the versions before on :8003 and :8004).
- `offline.mjs` needs port 8002 free (stop Shot Plot first).
- `rings.mjs` (Dec 22): circles, boxes and asterisks around tagged words: one shape per tag, no letter crossed, the same after zoom,
  leaving and returning, a redraw and a removed tag, and the annotated PDF. `samples/rings.fountain` holds the awkward cases.

## Tests (Prompt 7, Dec 23 2026)
`gen7.py` writes stand-ins for the audit's own samples (never reachable from a build session): Harbor Line 101 and 102 (Fountain, FDX, PDF),
Corner Booth (double-spaced multi-cam), The Lighthouse Keepers (stage play, text and PDF), Low Tide Motel as FDX and PDF, `every-mark.fountain`,
`shooting-script.pdf` (A12, 112AA, numbered CONTINUED lines), `dual`, `types.fdx`, and `long-road` (75 pages, FDX with stored pages and its PDF).
- `p7.mjs` (1440, 1280, 1024x1366, 390): the review step from My Scripts (file, Change File, paste, Cancel, Escape, Enter, NYU twice, refresh), refused
  files, every reading fix in each file type, dual dialogue and emphasis on the page (zoom, leave and return, refresh), sides and lined prints with
  act lines, a new draft skipping the review, a film's THE END and a film with no dialogue reading as before.
- `p7grove.mjs`: a TV episode, a multi-cam episode and dual dialogue into the real Grove (:8000), a team project and a read-only link.
- `cmp7.mjs`: the version before on :8004 against this one: the same lines and eighths for film PDFs and FDXs; prints the FDX vs PDF page and
  eighths comparison and writes `long-road-eighths.csv`.
- `makeScript(res, title, nyu)` makes a script at once; `finishImport` opens the review step. `reg.sh` now also runs p7, slink and blink (`NEW=1`).

## Tests (Prompt 8, Dec 23 2026)
- `p8.mjs` (1440, 1280, 1024x1366, 390): Drafts as a timeline with one draft, three, and a skipped color; any two compared, swapped, side by side
  twice; the three tabs twice; the changed lines in each revision style; Merge and Split coming back to Shots; Lock and New Revision's color list;
  a cut scene put back as OMITTED from pasted text, a PDF and a Final Draft file, with no line of the file moved, and kept in the next color;
  read-only links: a clean PDF, the Owner's seal and never the reader's settings, a new note and a new draft arriving by themselves, off, on, delete.
- `p8team.mjs` (1440, 390): an Owner, an Editor, a Commenter joining from an invite, a Viewer and a View Only Editor: every download and copy from
  every place, twice; links, Import New Draft, Lock, Layers and synopsis buttons by role; My Pen private, shared and taken back; colors after someone
  leaves; new drafts with notes on four layers, replies, private pens and drawings, with and without the tick; snapshots; the old personal copy on a
  second device; signing out. `RULES=old` runs it against the rules live before this build (`rules.old`).
- `p8old.mjs`: a team project and link made by the version before (:8004, `git worktree add` at 0bbad95), opened here; also with `RULES=old`.
- `p8rules.mjs`: the merged rules asked directly for each role, The Grove's included.
- `reg.sh` runs the three at the end, and `NEW=1` for all.
- A dialog's HTML stays in `#modalBox` after it closes: ask `mdOn('#id')`, never `$('#id')`, before redrawing one.
- A team member's notes start on My Pen, which is theirs alone: a test that expects a teammate to see a note must write on a team layer.

## Tests (Prompt 9, Dec 24 2026)
The Grove (:8000) and Shot Plot (:8002) are the real ones, checked out beside; the version before is on :8004 (`git worktree add` at 3012a4e). `serve2.sh`
starts the last two. `cp rules.new` is this repo's rules, `rules.g1` The Grove's G1 (0852100).
- `p9.mjs` (1440, 1280, 390): the two sections in the draft menu, a send and a pull that fail, Try Again, Open In The Grove; a heading from The Grove and
  ⌘Z; a rename, its Undo and Redo reaching The Grove with the actor; Match The Grove under an open dialog, kept, refreshed, on a second device; a reworded
  clearance; a plan linked in The Grove; a new draft arriving as the same script with its numbers shifted; the old draft opened, edited, its next one deleted;
  a production that's gone.
- `p9team.mjs` (1440, 390): an Editor off the production with the Owner signed out; Minors' Details hidden; a Commenter; Shot Plot's import and team plan;
  a plan The Grove links; a new team draft; unlinking; leaving the project; a script too big for one plan. `RULES=g1` = before the new rules are published.
- `p9old.mjs` (1440, 390): a script linked, and given a new draft, by the version before; a script with no scenes; signed out.
- `p8rules.mjs` also asks the rule for the linked script's copy.

What other tools read: `sdsrc` has a `pj` field beside `d` (the team project whose Owners and Editors keep it current); `l_<id>` has `kind` 'lg' when only
The Grove should use it (`own: 1` = still the current draft's own copy), and `at`; `g_<id>` has `sent`; `projects/{p}/drafts/{home}/lk/grove` is the team's link and
`lk/g` is read like `g_<home>`. `m_<id>` with `team` is a team script's line for Shot Plot's import. No change event was added or renamed.
- `sd6rules.mjs`: SD6, a live share link to a Shot Plot plan brought up to date by whoever may edit the plan. The rules asked directly: a plan of one's
  own and a team plan, every role, frozen, off and expired links, a link made by someone else with the plan's id, and the most reads it can need
  (three productions, the last of six plans, a link of 13 pieces). On the rules before it, only the checks marked + fail.
- `p8old.mjs` needs :8004 at 0bbad95, the Prompt 9 tests need it at 3012a4e: `serve2.sh` starts the second.

## Tests (Prompt 10, Dec 24 2026)
`pip install pymupdf pillow` (`pdft.py` reads the PDFs the tests download: text, half pages, images, colors, grays).
- `p10.mjs` (1440, 1280, 390): the accordion rail; every export's name, preview, options (each twice), download, file name; Prepared For as it is typed;
  Sides, a long day's cover, a booklet's page order, the Lined Script; Black And White measured on the pages; Review, Undo in the pane, old sheet edits;
  Credits; Notes Summary as a .docx; the last export per script; LOCKED and revision names.
- `p10grove.mjs` (1440, 390), the real Grove: its days in Sides, Lined Script, Production Report, Send To Shot Plot and Shooting Order; a move waiting on
  the Sequencer read as `boardNow` in its shell.js reads it; an element taken off and two merged there, with Undo; links to a scene; a new draft.
- `p10team.mjs` (1440, 390): My Pen, the four download settings, Review by role, `lk/g`, a teammate's link, a shared link's PDF.
- `perf10.mjs`: a tick to the page redrawn, 111 pages. Before: Annotated 624 to 732 ms, Editor's 305 to 360 ms. After: 159 to 228 ms, 156 to 218 ms.
  With `SLOW=4`: before 1096 to 1335 ms and 961 to 1115 ms, after 182 to 595 ms and 181 to 582 ms.

How it is put together: `STUDIO` is the rail, `ST_OPEN` opens a pane, `stPane` draws one, `pvBind` keeps its preview (`paged` = one part per script page, only
the one on screen is built). Nothing else names a file but `fileName`, through `saveDoc`. `stOver` opens a dialog over a pane and comes back to it.
What it reads from The Grove: the records `board`, `day` and `scene` (ar `base`) of each linked production; in `g_<home>` and `lk/g`, `rm`, `mrg` and the `sid` on
`h` and `t`. New in a script: `gRm` (which of those are taken in). `days` and `bdEdit` are no longer written. What Script Desk sends is unchanged.

## Tests (Prompt 11, Dec 24 2026)
- `p11.mjs` (1440, 1280, 1024x1366, 390), mouse first, then keys: Review (one of each kind answered both ways, its details, the Show filter, Accept All, a refresh); the scene
  list opened to its parts and shots, its dots; every pass, its layers, More and the picker; Go To from the page and from a field.
- `p11team.mjs` (1440, 390): Review, dots, passes and Go To by role; answers reaching the team; Shot Plot's changes accepted and turned down, and left to The Grove when a
  production links the project; My Pen in the Notes pass.
- `p11grove.mjs` (1440, 390), the real Grove: "sides day 2" with and without its days; what is taken off or merged there never waits in Review; Match The Grove answered there.
- Older tests changed for what moved into Review: keys, keys2, minors, p4, p5, p6, p6team, p8team, p9, scroll, splits, words.

How it is put together: `rvAll()` is every open item, built when asked for and dropped by `rvSoon()`/`rvDone()`; an item is `{id, g, k, gk, lab, x, yes, no, more}` and `rvAnswer`
answers it. `RV_K` are the kinds Script Desk spots, `RV_X` what comes from outside (Shot Plot, The Grove). `PASSES` holds each pass's tools, panel and layer; `passLy` finds
that layer in a script or a team. `cmAll()` lists what Go To can open, exports from `STUDIO` through `openStudio`, days from `gDays()`. `covMark` marks the shot opened from the list.
New in a script: `pass`; `needNo` (Location Needs turned down) is now saved, kept in new drafts and undone. Nothing new is sent to The Grove or Shot Plot.
Room for The Upgrade: a new kind of item is one more `add(...)` in `rvBuild` and a line in `RV_K`; a Markup pass is one more line in `PASSES`.

## Tests (Prompt 12, Dec 25 2026)
`./go.sh` starts whatever isn't running (emulators, :8001 this repo, :8000 The Grove, :8002 Shot Plot, :8004 at 3012a4e, :8005 the version before, at 19ec772).
- `cmp12.mjs`: the version before (:8005) against this one, twelve sample files (PDF, FDX, Fountain, text): scenes, eighths, scene ids, the link, CSVs, views, page numbers and the
  text and places in six PDFs are the same. It writes `eighths-before-after.csv`.
- `p12.mjs` (1440, 1280, 1024x1366, 390): the field list through saving, a backup, Undo, a new draft, a read-only link and the link; suggestions that change nothing; shoot-day
  prints without Development; the starting layers; people's colors; Spotted; the beats; Changed On The Day; Stage Play's units, tabs, sections, act groups and third level (set here,
  not offered); the Ep column; the series row and view; the rail with every planned export at 900 and 735 high.
- `p12team.mjs` (1440, 390): the same fields and suggestions in a team project, a read-only link, a new team draft.
- `p12grove.mjs` (1440), the real Grove and Shot Plot: an episode sent to both, a series' own record, lines left by Shoot Day, a play never sent.
- Changed for what moved: p6, p8team, p10, p10team (the exports list), p10 (Development isn't offered on a shoot-day print), p11 (Lining uses Shot Planning), slink ("Proposed").

How it is put together, for The Upgrade:
- **A format** is an entry in `FORMATS`: its units, `find` (its scene finder), `groups` (acts), `views`, `sc` (Scene tab sections, drawn by `SC_MORE`), `bd` (Breakdown tabs, drawn by
  `BD_MORE`), `cats`, `days`, `eps`, `send`. `FMT_ON` is what is offered: only film. `fx(k)` reads the open script's, falling back to Film's. Lengths are printed by `lenT` alone.
- **A saved field** is a line in `FIELDS`: its name, kind, what a new draft does with it, and marks for Undo, the link and team records. Nothing else lists fields.
- **An export** is a line in `EXPORTS` (`exAdd`): family, name, file name, script pages or not, formats, whether it needs shoot days. The rail, ⌘K, naming and branding read it.
- **A view** is a line in `VIEWS` and a tab in the format's `views`. `#seriesWrap` and `openSeries(id)` are the series page, empty. `S.ser` is the series, `S.ep` and `S.epT` the episode.
- **Suggestions** are `S.mk`, beside the lines and never in them: `{id, k:'mk', op, s, t, x, el, to, q, ly, by, at}`. `isMk` is true for one and for a comment on one. In a team project
  `ly` must be the project's own layer id, or nothing is sent. Nothing that measures, tags, prints for a shoot day or sends may read `S.mk`. `--mk` (dashed violet) is Markup's look; a
  person's ink is `memColor(uid)`, from `MINK`.
- **Changed On The Day** is `dayNote` and `dayL` on a scene, read through `dayCh`. The Grove leaves lines in `g_<home>` or `lk/g` as `dc: [{id, sid, was, said, by, at, ed}]`, `x: 1` to take one back.
- **A series' shared needs and permits** are read from `SERL`, after the script's own.

The Upgrade's order (Arsh Dhillon, Dec 25): formats and import for Film and Stage Play, the play's Breakdown, Rehearsal, Prompt Book, Performances, Markup Mode, then TV, then multi-cam.
What The Grove needs (the pickers when Stage Play starts, `dc` with Shoot Day, the rest when TV starts):
- An episode in a series is sent to `rec/sdsrc_<script>` instead of `rec/sdsrc`, with `fmt`, `ser`, `ep`, `epT`, and `ep` on each scene. Read them, match scenes by `sid`, show the Ep column.
- With a production open, The Grove also takes the account's `l_<script>` copy and writes `rec/sdsrc` itself (`follow` in grove-board.js). That has to go to the episode's own record.
- `firestore.rules`: `gScript()` and the `parts` rule name `sdsrc` only, so a team Editor off the production can't update an episode's record.
- Both script pickers list every `m_` record. They skip ones whose `fmt` is `stage`.
- Shoot Day writes `dc`; the DPR's "played differently" reads `dayNote` and `dayL` from the link.

Found while testing and fixed here: items turned down in Spotted and the title page's contact were lost in a new draft; an account copy made on another device left out the format; a
team project closed while it was sending threw an error. In one browser context Chrome keeps six connections to the emulator, so three open tools can stall a send: close one first.

## Tests (Stage Play 1, Dec 25 2026)
`python3 gen13.py` writes the made-up play in every typing style (`lamp-*.txt`, `lamp.fdx`, `lamp.pdf`, `lamp-courier.pdf`). :8005 is the version before, at efd33ee.
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p13.mjs` (1440, 1280, 1024x1366, 390): the format at import (Detected, the other one, arrow keys, NYU, Cancel), eight files and pasted text, Act › Scene, pages and tenths, run time, marks by hand,
  spotted breaks, the format changed twice with Undo and a refresh, tags, both Breakdown tabs, every export, a new draft, a play of one line and of none. `PRIV=<folder>` also reads every script in a
  folder outside the repo: a real play is tested that way and never copied here, nor any words from it.
- `p13team.mjs` (1440, 390): a play in a team project, the format changed for everyone, a Viewer, a read-only link and its PDF, a new team draft.
- `p13lock.mjs` (1440, 1280, 1024x1366, 390): Lock As Rehearsal Script: its names, colored revisions with scenes added first, in the middle and last in an act and scenes cut, Final Draft and PDF files as
  revisions, prints, exports, Drafts, the format changed while locked, both ways to unlock, an act marked by hand.
- `p13grove.mjs` (1440), the real Grove and Shot Plot: a play is in neither list; a linked film made a play leaves both and they keep their last copy; a film again, it sends again.
- Changed for what moved: p7 (the sample play has scenes now), p12 (both formats offered; the later stage play tabs are checked on a stand-in format), p12grove.

How a play is put together:
- **Reading**: `parseText`, `parseFDX` and `parsePDF` take the format as their last argument; `res.again(fmt)` reads the same file as the other one. `fmtGuess(res)` is the guess. `S.geo` holds the play's own
  columns, `S.chars` its character list, `S.inf` its setting and time, `S.mpp` its minutes a page when not 1.
- **Acts and scenes**: `findPlay` fills `SC` and `PLA` (the acts: `t`, `n`, `i`, `ks`). A line marked by hand is `S.splits[i] = {m:1}`, with `act:1` for an act; one turned down is `S.unhead[i]`. Likely breaks
  come from `playBreaks` and wait in Review (`brk`). A scene marked before a typed "SCENE 2" is part 2 of Scene 1, so no two scenes share a number.
- **Lengths**: `e8` underneath, as on a film, in steps of .8, so tenths of a page add up exactly. `pg1` prints them, `ppOf(ks)` gives the page range, `runT` the run time.
- **Never sent**: a play's line in the account is `kind:'mp'`, a film's `'m'`. The Grove and Shot Plot list only `'m'`, so neither needed a change. `l_` stays as the last copy.
- **The lock**: a film's is the Shooting Script, a play's the Rehearsal Script (`lkWord`). Numbers count by act: `II.A1` before `II.1`, `II.1A` after it, a scene added last takes the next number. A cut scene's
  OMITTED line is in no scene (`playKind` 'out'). Each format keeps its own locked numbers (`st.lkN`). A revision's page takes the locked number of the page most of its lines came from (`dfPages`).
- **Room for the rest**: Breakdown tabs go in `FORMATS.stage.bd` and `BD_MORE`, Scene tab sections in `sc` and `SC_MORE`. Rehearsal, Prompt Book and Performances join `VIEWS` when built.

Final fixes, found here and there before this build:
- In a team project a Viewer can type in the Scene tab's boxes (Scene Number, Length, Synopsis), on a film too. Nothing is saved or reaches anyone, but the words stay on their screen until a refresh.
- A film's prints show OMITTED without its scene number beside it; the page on screen shows it. A play's prints show it.

## Tests (Stage Play 2, Dec 25 2026)
`python3 gen14.py` writes a made-up play with entrances and exits typed every common way, and its Blue revision (`orchard.txt`, `orchard-blue.txt`); `gen14b.py` a 131-page one in one piece. :8005 is the
version before, at c177972 (scriptdesk-v63).
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p14scan.mjs`: 80 directions, each with who it brings on or takes off, and whether that is plain or waits in Review.
- `p14.mjs` (1440, 1280, 1024x1366, 390): the chart, all six Breakdown tabs twice, On Stage, the page, the scene list, Review, marks by hand, Props, Costumes, Set & Shifts, the four PDFs and spreadsheets,
  a refresh, the format changed and back, a play of one line and of nobody.
- `p14lock.mjs` (all four sizes): a new draft, a lock, Blue, Pink and a scene added in a color, unlocking. `p14team.mjs` (1440, 390): Owner, Editor, Commenter, Viewer, a read-only link, a team revision.
- `p14real.mjs` (1440, 390): what real plays taught this build, on made-up words: a short cue that is a longer name, people introduced mid-scene, a first entrance that opens the scene, a direction that isn't a
  place, pages that break at the ends of sentences. Real plays are tested by hand from a private folder (`PRIV=dir node p13.mjs`); none of them, or their words, are here.
- Changed for what moved: p13 (a play opens on Breakdown, four more exports).

How the Breakdown is put together (`frBuild` and what follows it):
- **French scenes** are `FR`, worked out with the scenes and never rows of `SC`. `S.ent` holds only what was decided by hand (`in`, `out`, `no`, `join`, `on`, `off`); what the directions say is read each time.
  Change one only through `frDo`. `FRW` is what waits in Review, `FRM` the marked words by line, `frNow()` the one that is open. None are made for a Viewer or a read-only link.
- **Letters** run a, b, c. Locked, `S.frL` holds each with its scene, and one added after I.2a is I.2a1.
- **Costumes**: `S.looks`, and `S.wear` (from this line on, this look). `quickAll()` is every quick change, under `S.qc` pages offstage (1 when not set); a typed intermission between is never quick.
- **Props** are on the scene (`st.pp`), **shifts** too (`st.sh`), worked out by `plShifts()`.
- **Prints**: `gridPDF` draws all four; `PLX` has each one's PDF and rows.
- **Room for Rehearsal**: a block of work can hold French scenes by `f.i` and `f.num`; its cast is `f.on`. Call These French Scenes goes on the French Scenes tab when Rehearsal is built.

- **Reading names** (`plNames`): the whole name, a part nobody else has, initials in capitals (SM), and a shortened name written more than once. `plSame` is a name typed short a few times: directions read it as the
  longer one, and Review asks (Same Character). A name in capitals with an age, first seen mid-scene, waits as an entrance.
- **Pages of a Final Draft play** (`playPages`, `sent`): a column holds one character more than its width, a dash may hang one past it, and where the file says BreakDialogueAndActionAtSentences a page breaks only
  after a sentence, never leaving one line. Checked line by line against a play's own PDF. Films don't use this code.

Fixed here: after a lock, the first Undo also took back the numbers the lock had just set, on a film too.

For final fixes, from this build: a scene that opens on "She runs off", with no name in that scene yet, isn't offered as an exit; it can be marked by hand.

## Tests (Stage Play 3, Dec 26 2026)
The made-up play is `orchard.txt` again. `pip install pymupdf` first: without it cmp12 and p13 can't read PDFs. :8005 is the version before, at 21364f1 (scriptdesk-v64).
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p15.mjs` (1440, 1280, 1024x1366, 390): Call These French Scenes, blocks of every kind, calls and releases, a day's name, start and place, dark days, actors (two roles, one call), Send The Call, the report, notes by
  department, timed runs and the run time, Send The Report, Undo, leaving and coming back, a refresh, the format changed and back, the three PDFs and spreadsheets, keys, a play of one line and of nobody.
- `p15lock.mjs` (all four sizes): a new draft, a lock, Blue and Pink, a scene cut, unlocking. `p15team.mjs` (1440, 390): Owner, Editor, Commenter, Viewer, Contacts hidden, two people at once, a read-only link, a revision.
- Not tested: the Share button's own sheet and a real mail app (the harness checks the address, subject and text handed to them).
- Changed for what moved: p13 (three more exports).

How Rehearsal is put together (the block that starts "Rehearsal (Stage Play 3"):
- **A day** is a record in `S.rh`, changed only through `rhDo`. In a team project each is a record of its own beside the tags (`bd/`, kind `rh`), so two people on two days never collide and a Viewer never gets one.
- **A block** holds French scenes as runs of lines, `f: [{i, e}]`; `rhFr` finds which ones those are now. Neighbours picked together are one run, so one added between them after a lock is in the block. `cut` names any the script lost.
- **Calls** are worked out each time (`rhCast`, `rhCalls`). Only the day has a start time: a block starts when the one before it ends.
- **A report** is `rep` on its day. Sent, or carried into a new draft, it keeps its own list and numbers (`rep.fz`); changing that day's work brings it back in step (`rhThaw`).
- **Run time**: `runMin` and `paceNow`. The latest run of each act counts; an act never timed takes the pace of the others; a rate typed in the Story tab (`S.mpp`) wins. `S.pc` is the pace for Viewers and links.
- **Actors** are `S.ply`; their emails `S.plyE`, kept with a team's Contacts (`sens/con`), and never in a link.
- **Room for the rest**: a performance's run times should go through `paceNow` too. Notes by department (`RH_DP`), `rhNote` and `rhDoc` can serve the show report.

## Tests (Stage Play 4, Dec 26 2026)
The made-up play is `orchard.txt` again; `gen16.py` makes `samples/duet.pdf` (`pip install pymupdf reportlab` first). :8005 is the version before, at 2ea1d9a (scriptdesk-v65).
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p16.mjs` (1440, 1280, 1024x1366, 390): cues from a picked word in all five departments, point cues, moving, editing and deleting; standbys placed, shared, dragged, merged, split, deleted and switched off; blocking notes
  and sketches with every tool, a scene's ground plan, Copy From; the Cues tab and its filters; the prompt book (one page, facing pages) and the cue sheets, PDF and spreadsheet; keys, Undo, everything twice, leaving and
  coming back, a refresh, the format changed and back, a play of one line and a blank one; two speeches side by side in a PDF.
- `p16lock.mjs` (all four sizes): a new draft, a lock, Blue and Pink, a line cut and brought back, unlocking. `p16team.mjs` (1440, 390): Owner, Editor, Commenter, Viewer, two people at once, a read-only link, a revision.
- Not tested: a real iPad with an Apple Pencil, and picking words with a finger on a real phone (the harness works both with a mouse).
- Changed for what moved: p13 (two more exports), p15 (one more tab).

How the Prompt Book is put together (the block that starts "Prompt Book (Stage Play 4"):
- **`S.pb`** holds every cue (`q`), standby someone touched (`sb`), blocking (`bl`) and a scene's ground plan (`gp`), changed only through `pbDo`. In a team project each is a record of its own (`bd/`, kind `pb`).
- **A cue** is on a line and a place in it, with the words it was put on, so it follows them through edits, a lock and a revision (`pbCarry`). Words that are cut leave it at the top of Cues, waiting to be placed.
- **Standbys** nobody touched are never stored: `pbSbs` works them out from the cues each time, half a page before, and never before the act. One that was touched (`pbOwn`) is stored and never moved again. `S.pbs.off` turns them off.
- **Sketches** are flat lists of points (Firestore can't hold a list in a list). A blocking sketch is drawn over its scene's ground plan and doesn't hold a copy of it.
- **`may:`** on an export hides it from someone whose role can't see what it prints.
- **Room for Performances**: a show report's calling notes can point at a cue by its `id`; `pbNum` gives its name.

Fixed here: a fading message with a button still caught clicks where it had been; the Rehearsal documents were offered, empty, to a Viewer; in a play's PDF, the end of a right-hand speech that ran on after the left one
went to the left speaker.

For final fixes, from this build:
- A film's PDF reads side-by-side dialogue the same old way (`Math.min(...rx)-6`), so the same slip can happen there. Left alone: films had to read exactly as before.
- Words can't be picked from the keyboard in the Prompt Book as they can on the Script page (⌥K). Blocking is added on a line clicked first.
- Two people with the same team project open when The Grove takes a prop off can, rarely, both take it in, and then the second one's Undo brings it back. Seen once in five runs of `p10team`, with two lanes of tests running;
  that code is as it was in v65.

## Tests (Stage Play 5, Dec 26 2026)
The made-up play is `orchard.txt` again; `python3 gen17.py` writes `house.txt`, a play with no act and no scene typed anywhere, and its Blue revision. :8005 is the version before, at 0282b3b (scriptdesk-v66).
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p17.mjs` (1440, 1280, 1024x1366, 390): 36 directions, each a sure break, one for Review or none; the untyped play at import, Review, Not A Scene, the format changed and back; the first performance date added in
  Rehearsal, the list, clock times, late, averages, over midnight, the run time beside timed rehearsals, notes on a French scene or a cue, Send The Report, the PDF and spreadsheet of one and of all, Undo, keys, a refresh,
  one act, three acts with a prologue and an epilogue, a play of nobody.
- `p17lock.mjs` (all four sizes): a new draft, a lock, Blue and Pink, unlocking; the acts and scenes that were worked out go with their lines. `p17team.mjs` (1440, 390): Owner, Editor, Commenter, Viewer, two people at once, a
  read-only link, a revision.
- Not tested: the Share button's own sheet and a real mail app, as in Stage Play 3.
- Changed for what moved: p13 (one more export; the untyped sample now has its acts and scenes), p13lock, p12 (the last tab needs a performance).

How it is put together (the block that starts "Performances (Stage Play 5"):
- **`S.pf`** holds each performance, changed only through `pfDo`. In a team project each is a record of its own (`bd/`, kind `pf`). A Viewer and a link never get one. `viewOk` shows the tab once there is one.
- **Only clock times are stored**: `rep.up` and `rep.dn` by act. `pfTimes` works out the acts, the intermissions and the total, `pfAvg` the averages up to and including that performance. Acts are `pfActs`.
- **Run time**: `pfRuns` goes into `paceNow` beside the timed rehearsals; the latest of each act counts.
- **Notes** are `rhNote` with its last argument set, by `PF_DP`; a note can hold a cue (`q`) and follows its number.
- **Breaks**: `playBreaks` finds them, `sure` or not. `autoBreaks` makes the sure ones when a play with nothing typed is read, marked `a` so they go if it is made a film. `plTo` reads the place, `plSamePlace` gives one place one name.
  A play already open, and a new draft, get nothing by themselves: there they wait in Review.
Fixed here: "(BLACKOUT.)" on a line of its own in a text file was read as a character's name.

## Tests (Stage Play 6, Dec 26 2026)
Markup Mode. `mklib.mjs` holds what its tests share. `samples/greenhouse.txt` and `greenhouse-plain.txt` are made-up plays for the two fixes. :8005 is the version before, at 9f232e9 (scriptdesk-v67).
- `cmp12.mjs`: every film sample, the version before against this one: nothing differs.
- `p18.mjs` (1440, 1280, 1024x1366, 390), on a film and then a play: turning it on three ways; typing, deleting, replacing, one letter; every letter key types while it is on; selecting by mouse and by keys; the arrows; Return, Tab, names, times;
  a line's type; cut and paste as one move; a cut scene, a new one (12A); a line broken in two and two run together; typing in empty space; the card, its replies, stepping; whose show; the Notes tab; the passes it is off in; I'm The Writer,
  Accept, Reject and Undo; leaving, coming back, a refresh. The script's lines, lengths and counts are compared before and after.
- `p18lock.mjs` (all four sizes): Make Draft from four kinds of file, tags and a shot kept, the undecided one carried with its reply; a cut and a new scene with typed numbers; side by side (made, not made, made differently) and Suggest Again;
  Marked Script, Applied Script and Changes List, their panes and file names; sides, clean and lined scripts, breakdown sheets and the link the same with and without suggestions; the Final Draft file read back line for line from ten samples;
  a locked film; a play's cues, standbys, blocking, ground plan, French scenes and show report through a draft made here and through Blue.
- `p18team.mjs` (1440, 390): an Owner, two Editors, a Commenter, a Viewer; two typing at once; My Pen shared, and carried into a new draft; two on the same words; Editors Can Accept Suggestions; a locked play.
- `p18caps.mjs`: capitals in a play's directions, and furniture brought on at the end of a long sentence.
- Not tested: opening the .fdx in Final Draft itself; a real iPad or iPhone keyboard, dictation and an Apple Pencil; Safari.
- Changed for what moved: p13 (three more exports, one more pass), p12 (one more tab in Print & Export), p4 (I'm The Writer in the script's menu), p5 (Markup Mode first beside selected words), keys (M turns Markup Mode on).

How it is put together (the block that starts "Markup Mode (Stage Play 6"):
- **`S.mk`** holds the suggestions; what one is, is told at the top of the block and at `isMk`. Replies are in `S.rp` with the suggestion's id in `p`, saved on a script of one's own now too.
- **`mkIndexOf(lines, suggestions)`** says what each line loses and gains; the page, the prints, side by side and the new draft are all made from it. `mkTake` gives the lines with the suggestions taken; `mkPages` their pages.
- **On the page** suggested letters are drawn from an attribute (`data-x`), never as text, so every place that counts a line's letters still counts the writer's.
- **The caret** is between atoms (`mkAtoms`): `{i, o}` in the writer's line or `{m, c}` in a suggestion. Typing goes through the hidden `#mkIn`, so a phone's keyboard works. `mkPut` puts words in, `mkDel` takes them out; both join what touches.
- **Make Draft** (`mkMake`) goes through the same review as an imported file. `mkMapOf` finds a place in the new draft by its letters when it was made here, by its words when it came in a file.
- **Final Draft tracked changes** were left out (no sample; the format isn't published). `fdxOf` writes an ordinary file.
- **Room for TV**: the types are `MK_T`, their order `mkNext`; multi-cam needs its own.

For final fixes, from this build:
- A Return in the middle of a line, on the page, shows what follows at that line's own margin even if the new line's type has another; the new draft and the prints have it right.
- Marked and Applied Script fit an added passage by tightening that page's lines; a very long one makes its page small.
- Shoot Day Line Change waits for The Grove's Stage C.

## TV 1, Series And Blocks (live as scriptdesk-v69; started Dec 26 2026 from 05be2e3, scriptdesk-v68)
Approved mocks: the page "TV 1 · Dec 26" of the Formats and TV series canvas, 14 boards. :8005 for `cmp12.mjs` is `git worktree add /home/claude/sd-v68 origin/main`.
Built: the block that starts "TV Single-Cam" in index.html.
- **Reading**: the film reader reads the file, `tvOf(res)` makes it an episode and gives `parts`, one for each "EPISODE TWO: ..." line (`epMarks`). That line stays on the page as `t:'act'` with `f.ep`, in no act and no scene.
  `res.fd` is what a Final Draft file says about its own look. `fmtGuess` says tv from an episode number, an episode line, a teaser or an END OF ACT; more than one lettered scene (multi-cam) still says film.
- **Final Draft's look, episodes only** (Arsh Dhillon, Dec 26: "A"): `S.geo` holds the columns and `geo.st` the heading and act styles; `tvLook` and `boldT` read it. Eighths keep Script Desk's own rounding.
- **Headings**: `tvHead` reads "PIER--DAWN." and "FLASHBACK. KITCHEN" for an episode only. **Acts**: `tvActs`, `tvGroups`; `S.acts[line]` is an act named or turned off by hand (no button for it yet).
- `tvread.mjs` prints what a file is read as, in counts.
- **The import step**: `drawReviewTv` for TV, `impWire` for all three. `IMP.parts` is each episode found in the file. `makeScript(res,title,nyu,fmt,more)` takes the series and number.
- **A series** is `{id,t,ty 'on'|'lim',plan,lc,lab,blk,by,at,del}`: `sdesk.series` in the browser, `ser_<id>` in the account, `projects/{p}/drafts/{home}/lk/ser` in a team, with each episode's counts in `lk/dig` and `srs` on the project. firestore.rules did not change. An episode holds `S.ser` and `S.epk`, which its drafts share.
- **The page** is `SX` and the `sr*` functions, one block of code at the end of index.html, headed "TV series". `srDo` changes a series, with its own Undo. Labels are suggested within a season from two episodes up.
- **Sharing** (`srShare2`): each episode stays its own project; one invite holds a place in each it covers.
- **Send To The Grove** is built and hidden: `SR_SEND.on`. It opens The Grove at `?sdbk=<block id>`, and the block is saved as `bk_<block id>`.
- **Paper**: `epT8` adds the episode number to the title printed on pages. A film's and a play's are as they were.
Tested (made-up episodes from `gen19.py`): `cmp12.mjs` nothing differs for a film or a play; `p19.mjs` and `p19lock.mjs` at 1440, 1280, 1024x1366 and 390; `p19team.mjs` at 1440 and 390. p4, p7, p12 and p13 expect the new import step.
Not tested: the .fdx in Final Draft itself; a real iPad or iPhone.

### To Camera (same build; boards 15 to 22 of that page)
- `tcRead` reads the lines, films and episodes only: 'y' is spoken to the lens ("(to camera)", "(to us)", "(to the lens)"), under the name or beside it; 'q' waits in Review: a look, an action line, "to the audience",
  or the same character's next speeches until someone else speaks. Typed beside the name it is for that speech alone. `tcAll()` is worked out from the words; only an answer is stored, in `S.tc[line]` (1 marked, 0 not), and `tcCarry` takes it into a new draft.
- Shown: the page, the scene list and its filter, the Scene tab, Breakdown and its filter, Review, the shot card, Sides. Not on the Lined Script, Clean Script or anything sent to The Grove.
- CAMERA alone in capitals is never offered as a prop in a film or an episode.
- `cueLo`: a name in capitals with small letters in parentheses beside it is a name, in Fountain, text and PDF, films and episodes.
- Tested: `gen20.py` and `p20.mjs` at all four sizes.
- **If The Grove should show it** (not changed): the link data would need, per scene, how many lines are to camera and whose, and per shot whether it covers one. The call sheet's scene row and the Shot List's row are where it would show.

For final fixes, from this build:
- Films, from a PDF: a name that ends in an initial and a period ("NELL R.") is read as dialogue. The .fdx is right.
- Films, from a PDF: a heading that runs onto a second line can lose its last word to the action below, and Script Desk's own "12 pt 1" numbers aren't read back.
- Films: Final Draft's capitals, name and parenthesis columns, plain headings and act style, as episodes have now.
- Films: a heading typed with a double dash: fixed in `slug.js` (Script Import Fixes, below); The Grove's copy still has the gap.

## Script Import Fixes (Dec 27 2026; live as scriptdesk-v70)
Rows IM3, IM5, IM6 and IM7 of the Reconciliation Ledger's Schedule tab. `p21.mjs` (1440, 390) tests all four, on made-up words. :8005 for `cmp12.mjs` is the version before, at 4131209 (scriptdesk-v69).
- **`spot.js`** reads one line and says what each thing in it is, from its sentence: `Spot.read(line, ctx)`. `Spot.scan(lines, ctx, props)` reads the script twice, because what is handled or worn in one scene decides what it is in all of them.
  Films, episodes and plays use the same reader. What it can't tell is left out; there is no default.
- **`spot-words.js`** is what common English words are (an object, clothing, furniture, a person, a sound …), made by `genwords.py` from WordNet 3.1, whose license is in its header. It is built, never edited; a word it has wrong is
  corrected in `genwords.py`. Nothing in the script leaves the browser.
- **Agreed with Arsh Dhillon, Dec 27**: handled by someone is a prop, in small letters too, once a scene. Worn is Wardrobe; taken out but not worn is Wardrobe when someone wears it anywhere, else a prop. Untouched furniture and objects are Set Dressing,
  offered once for a set (`o.also` holds its other scenes, and accepting tags them all); an object someone handles anywhere is a prop everywhere. Doors, windows, walls and floors aren't offered. A play has no Set Dressing offers: Set & Shifts keeps its set.
- **Answers hold through the script** (`spLearn`): turned down is `S.spotNo['t|word']`; moved to another category is read from the tags. This replaces SV12's one place at a time; answers given that way before still hold.
- **CAMERA** is never offered, alone or in a longer phrase. A camera someone could point at is (`CAMS` in spot.js: SECURITY CAMERA, VIDEO CAMERA).
- **An intercut called under the second heading** ("INTERCUT - PHONE CALL"): `icAssign` puts whoever was on the page before the line in this set, and whoever the scene before leaves in the other set there.
- **Headings**: `slug.js` splits on "--" and a long dash with no spaces. **The Grove's `grove-slug.js` still needs the same change**; the exact lines are in the Ledger's IM3 row.
- Changed for what moved: p5 (× is for the whole script), p18caps and p20 (one or two more things offered), cmp12 (leaves out the To Review count), keys (finds a word in a line with dashes).

What it still misses, for final fixes: things only named in dialogue; vehicles, sounds, people and makeup in small letters; a word in capitals that is also part of a character's name (TV, with a TV ANNOUNCER in the cast).
Found while testing (Ledger IM8), there before this build: a Final Draft file with an OMITTED heading opened as a new script counts it as a scene of 1/8; the PDF of the same draft doesn't.

## Synopses (Dec 27 2026; live as scriptdesk-v71)
Agreed with Arsh Dhillon, Dec 27. `p22.mjs` (1440, 390) and `p22team.mjs` (1440, 390), on made-up words. :8005 for `cmp12.mjs` is the version before, at 2acbd67 (scriptdesk-v70).
- **The automatic synopsis is gone** (`synSug`, a scene's first line of action). One already accepted stays.
- **Import Synopses**, in the draft menu and Go To: one box, one button. She asked for it this simple, so nothing is sorted or counted there; everything is answered in Review, with the same ✓ and ×.
- **`syn.js`**: `Syn.parse(text, scenes)` matches a pasted list by scene number (21A, 17 pt 1, II.1, Act Two, Scene One). A line for a scene in parts goes to every part; a line for one part goes to that one.
  `Syn.act(lines, o)` is one clear physical action in a scene, or null. **A wrong name is a failed build**: it names someone only when it is certain, and otherwise offers nothing. Its header has the rules. Nothing leaves the browser.
- **Records**: `S.sc[key].synIn {x}` waits for its scene, beside `syn` if the scene has one. `S.synX {id: line}` are lines that match no scene. `st.synRej` is the rule's sentence that was turned down. All three undo, save, go to a team and into a new draft;
  one waiting for a scene that a new draft cuts goes to No Match. Only `syn` goes to The Grove and Shot Plot.
- Review: `cur` on an item is the scene's own synopsis, shown under the new one as Current; × keeps it. Accept All leaves those alone. While a synopsis is being changed there, Review isn't redrawn (`rvSoon`), so the cursor stays.
- Something handed over isn't offered in a scene with more words of dialogue than action. A montage with several beats gets nothing.
- The scene list ends a long synopsis at a word, with an ellipsis (`synCut`).
- Changed for what moved: p4 (the menu's new item), p6 (synSug), p11 (synopses are imported first).
- `offline.mjs` copies what git knows: `git add` a new file before running it.
Found, with a home: Ledger IM9. The Grove replaces a synopsis typed there when a different one is accepted here (Stage B (9), in The Grove).

## Element Notes And Used By (Dec 27 2026; live as scriptdesk-v72)
Agreed with Arsh Dhillon, Dec 27. `p23.mjs` (1440, 1280, 1024, 390), `p23team.mjs` (1440, 390) and `p23grove.mjs`, on made-up words. :8005 for `cmp12.mjs` is the version before, at dabb444 (scriptdesk-v71).
- **An open element** has Used By, Notes and + Only In Scene, between Category and Merge Into. Cast has none of them; Featured Extras and Background have Notes; a play's costume has Notes, because **Worn By (`S.cosW`) stays the one place** for who wears it. Nothing moved or left.
- **`S.elx`**: `[{id:'ex|<cat>|<key>|<scene key>', c, k, s, n, ub:[names]}]`, one record per element (`s` empty) and one per element in one scene. A scene's `ub` is there only when it differs; `[]` is nobody. In a team project each is a record of its own under `bd/` (kind `ex`), so a Viewer never gets one.
- **Who counts where** (`exSee`): a person picked once counts in each of the element's scenes they are tagged in, and in all of them when they are tagged in none.
- Whatever renames, merges, moves or removes an element or a person calls `exMove`, `exWho` or `exDel`; a joined scene calls `exScene`. **A new way to do any of these has to call them too.** Merging joins the notes and combines the people; Separate doesn't take them apart again (⌘Z does).
- `exMove` also carries a play's Worn By and a prop's placing (`st.pp`) through a rename, which lost them before. A change of format turns Used By into Worn By and back.
- A new draft keeps them; the note of a scene that was cut waits in From The Last Draft.
- **To The Grove**, only when there is something: `exn` on the script `[{c, n, x: note}]`, `exs` on each scene `[{c, n, ub:[{c, n}], x: that scene's note}]`; `c` is a category's name there, or `cast`. The people are worked out per scene already. The Grove reads them since board-v1798401034 (Ledger IM11, IM12), and `p23grove` checks it. IM13 (the Producer's Brief) is The Grove's Stage B (12). Shot Plot reads neither.
- **Undo in a box you type in** (any of them: a synopsis, Changed On The Day, a note) skipped what was typed after the first letter and said a teammate had edited it. The step now stays open until the box is left (`pushUndo`).

## TV 2, Multi-Cam (Dec 27 2026; live as scriptdesk-v73)
Approved by Arsh Dhillon, Dec 27, as long as it follows industry standard; boards on page "TV 2 · Multi-Cam" of the canvas. `p24.mjs` (1440, 1280, 1024, 390), `p24lock.mjs` (the same), `p24team.mjs` (1440, 390), `p24grove.mjs` (the real Grove and Shot Plot) and `cmp24.mjs`,
on a made-up episode, "Fern & Sons" 103, typed eight ways by `gen24.py`. :8005 for `cmp12.mjs` and `cmp24.mjs` is the version before, at 36a48fe (scriptdesk-v72). The block "TV Multi-Cam (TV 2" in `index.html` holds most of it.
- **`FORMATS.multi`** is the fourth format. `isMc()` is multi-cam; `isEp()` is any format that sits in a series (`eps`). A film, a play or a single-cam episode goes through none of it.
- **Lengths**: a scene is measured by `mcLay`, the same lines laid out single spaced, 54 to a page, so a double-spaced page counts as half and .fdx, PDF, Fountain and text agree. The page itself stays double spaced (`S.geo.sp`). The scene list shows corrected eighths; the import step and the series page show typed pages.
- **Scene letters** are kept as typed. Shots are B1, B2 (A1-1 when a letter ends in a digit). A scene added after Z is AA; one added after a lock keeps the letter it was typed with (`mcN`). A new scene or act starts a new page when the file gives no page breaks.
- **Lines**: sound and effects lines stay action (`a`) and are recognised by `seOf`; they are underlined. Underlining the writer typed on entrances and exits is kept, never added. A cast list (`cl`) is checked against who speaks, in Review (`cl2`). Capitals in action suggest nothing.
- **Rehearsal** is the play's tab with a multi-cam week's words (`MC_K`): Producer and Network Run-Through, Camera Blocking, Pre-Shoot, Show, Pick-Ups. A show, pre-shoot or pick-up marks Shot, Pick-Up Needed or Not Shot; the rest Blocked, Rehearsed or Not Reached.
  A mark belongs to its block (`v[].b`), because a scene is rehearsed in the afternoon and shot that night. A play's marks belong to the day, as before.
- An interior is a set built on the stage, so no location agreement, insurance or permit is suggested for it. An exterior still gets them.
- **To The Grove**: the same link as a single-cam episode; no TV production type there.
- `cmp24.mjs` with `PRIV=<folder outside the repo>` compares private scripts between the two versions. They are never copied here.
- Changed for what moved: p4 (the menu's new item), p7 (the lettered sample keeps its letters), p12 and p13 (four formats offered).
- Sources: how a multi-cam page and week work was checked against published guides (No Film School, Scriptnotes 653, the Writers Guild Foundation, Final Draft).

For final fixes, from this build:
- Films: a scene can differ by 1/8 between Script Desk and a page count done by hand, and between the .fdx and the PDF of one draft (4 of 36 scenes in the test film). Shown to Arsh Dhillon; nothing changed.
- Films: a Final Draft heading typed as action is still read as a heading. That is right, but nothing says so in Review.
- Still untested anywhere: a Clean Script .fdx opened in Final Draft itself, and multi-cam on a real iPad and iPhone (the harness uses their sizes in Chromium).

## Stage Play 7, Named Units (Dec 27 2026; live as scriptdesk-v74)
Approved by Arsh Dhillon, Dec 27: 14 boards (claude.ai/artifact/JfwXvc5RqUNskwjJQMuEis). `p25.mjs`, `p25lock.mjs`, `p25el.mjs` (each 1440, 1280, 1024, 390), `p25scan.mjs` (1440) and `p25team.mjs` (1440, 390), on made-up plays from `gen25.py`; `k25.mjs` sets the kitchen up.
:8005 for `cmp12.mjs` and `cmp24.mjs` is the version before, at 08c0be3 (scriptdesk-v73). The block "Named Units (Stage Play 7" in `index.html` holds most of it.
- **A unit is the part there already was** (`S.splits`), with a name: `S.sc[key].un`. `isUn(s)` is true only for a play's scene in more than one part; a play with none, a film and an episode go through none of this. Numbers are 1.2, or I.2.3 with acts. A film calls the same split pt 1, pt 2, and the names wait for the play to come back.
- **Lengths** of a scene's units add up to the scene's own (`unShare`). The list shows Units or French Scenes (`sdesk.navM`), never both.
- **After a lock** (her answer): a unit started after 1.2 is 1.2A, then 1.2B; one after the last takes the next number (1.6). A number that was joined away isn't used again. `st.uN` holds a unit's number, `st.uU` on the first unit the ones used. Unlock This Version keeps them, as it keeps scene numbers; Unlock And Import renumbers.
- **`UR`** is the units as Rehearsal and the tables read them, beside `FR`. `dfWith` has to put `UR`, `MVE` and `MVW` back with the rest, or a new draft reads the wrong script.
- **Moves**: `mvScan` reads one direction; `MVE` is what counts, `MVW` what waits in Review (kind `mv`). By hand, and turned down: `S.mv`. Only scenes with units are read. A sentence that takes a thing and hands it on is one move. "Takes it out" (of a bag) is not off stage; "takes his hat off" waits.
- **`mvTrack`** follows one thing through its scene. Her answers: someone who goes off holding a prop takes it along ("Off, With Nora") and it is back when they are; a set piece nobody brings on is there from the top. A set piece stays until a move takes it off, whatever the script leaves out.
- Whatever renames, merges or moves an element calls `mvRen` through `exMove`. A new draft carries `S.mv` with its words.
- **Rehearsal**: a block called by unit has `u:1`, and so have its marks and notes. Blocks from before are by French scene and stay so.
- A Viewer and a read-only link get the units' numbers and names and no moves. Nothing of either is in what goes to Shot Plot; plays don't go to The Grove.
- Moved or renamed in a play: Split Into Parts Here is Start A Unit Here; Join With Part Above, in the ⋯ menu, is Join With Unit Above on the Scene tab. In a scene with units a prop's By and Where are under Starts in its panel.
- `cmp24.mjs` with `PRIV` ran her own plays in both versions. They, their words and their names are not in this repo.
- Changed for what moved: p13 (two checks that read "pt 2" in a play).

Later, agreed: several short plays in one evening.

For final fixes, from this build:
- Still untested: a one-scene play of hers as a Final Draft file (only its PDF was given), and units on a real iPad and iPhone (the harness uses their sizes in Chromium).
- A direction that says only He or She, with two people on stage, names nobody, so its move waits in Review. A play written that way has more there to go through.

## Older Drafts (Dec 28 2026; live as scriptdesk-v75)
Agreed with Arsh Dhillon, Dec 28. `p26team.mjs` (a team project) here; `olddraft-e2e.mjs` in The Grove's harness has the rest, both tools on one account. Each at 1440 and 390.
- **Nothing goes from an older draft**, and the draft menu says so: `lkPast`, "Older Draft, Not Sending", for The Grove and Shot Plot.
- **`synBack`**: when the newest draft opens, synopses written on the six before it wait in its Review, beside the one it has. Matched by `sid`. `st.synAt` is when a synopsis was last written or cleared (always write one through `synSet`); the later one wins. `st.synOld` is the last one offered, so × isn't asked again. One with no `synAt` (from before this) is offered only to a blank scene. A team draft's scenes are read from its own `sc` records, not from `dfState`.
- **`lkRetire`**: older drafts' copies become `lg`, `own:0`, so neither tool's list offers them.
