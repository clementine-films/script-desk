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
