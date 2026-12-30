# Frontier

[Open Frontier](https://knightwik.github.io/frontier-app/) in Safari. Use Share → Add to Home Screen. Open the new icon while online and select Frontier-Game-v19.zip in Files. Wait for Offline ready before disconnecting.

The installer validates the exact archive and stores the files locally in IndexedDB. No upload, remote game hosting or tunnel is involved. The ROM, artwork, trainer themes, and game-specific names are deliberately absent from this repository.

## v19 · Checkpoint 21

Use Check update → Apply update → Import v19 and choose `Frontier-Game-v19.zip`. Existing runs keep their original ROM (`v20.js` preserved for v18 saves).

- **All 21 DS-Style Alola Arena Sprites:** Replaced all 21 Alola boss arena sprites (Kukui, Guzma, Lana, Hau, Gladion, Plumeria, Lusamine, Hala, Olivia, Acerola, Kahili, Nanu, Hapu, Ilima, Kiawe, Mallow, Sophocles, Mina, Faba, Dexio, Sina) with crisp 32×32 DS-style pixel overworld sprites matching the Sinnoh/Unova/Kalos arena roster.

## v18 · Checkpoint 20

Use Check update → Apply update → Import v18 and choose `Frontier-Game-v18.zip`. Existing runs keep their original ROM (`v19.js` preserved for v17 saves).

- **Walkable Common Room Hallway:** Replaced the static intermission screen between boss arenas with a walkable Elite Four–style common room featuring six service counters and animated doors.
- **Oracle Lens (5 BP):** One-time run purchase at the Item desk granting 3 uses per battle (refreshed each battle) to reveal the opponent's committed action and exact first normal damage roll.
- **Simplified Emulator Controls:** Removed on-screen `Info` and `Start` buttons while keeping keyboard shortcuts and contextual controls.

## v17 · Checkpoint 19

Use Check update → Apply update → Import v17 and choose `Frontier-Game-v17.zip`. Existing runs keep their original ROM (`v18.js` preserved for v16 saves).

- **Pre-Battle Enemy Team Scout (`½ BP`):** Added a **Scout enemy (½ BP)** button inside the pre-battle Arena Lineup/Teams panel. Confirming reveals all 6 opponent Pokémon (moves, items, abilities, stats, auto-Mega, speed comparisons, and full Dealt/Taken damage calcs) before battle so you can pick the ideal counter-lead, at the cost of halving BP earned for winning that round (`⌊BP/2⌋`, enforced in both the GBA victory box and Rewards Shop).
- **iPhone Portrait UI Overhaul:** Cleaned up the cramped portrait header, gave the round label its own clean top bar, aligned control and tool buttons into crisp single-line rows with zero wrapping, and gave the touch pad a balanced handheld layout.
- **Landscape Mobile Teams Side Rails:** In horizontal phone mode, moved your 6 Pokémon boxes to a sticky left rail and the enemy's 6 red Pokémon boxes to a sticky right rail so the Speed bar and Dealt/Taken move cards appear immediately at the top with zero scrolling past rosters.
- **Formatted Ability & Item Info Dropdown:** Clicking a Pokémon's `Ability · Item` summary now expands into cleanly spaced, labeled sections (`AbilityName: description`, `<item icon> ItemName: description`, and a structured Lv. 100 stat grid).

## v16 · Checkpoint 18

Use Check update → Apply update → Import v16 and choose `Frontier-Game-v16.zip`. Existing runs keep their original ROM (`v17.js` preserved for v15 saves).

- **Tiered Recruit Swap Costs (1–3 BP):** Recruiting a Pokémon in the Rewards Shop now scales with Smogon competitive tiers — **3 BP** for top meta (`AG`, `Uber`, `OU`, `UUBL`), **2 BP** for mid meta (`UU`, `RUBL`, `RU`, `NUBL`), and **1 BP** for lower tiers (`NU`, `PU`, `ZU`, `NFE`, `LC`), with color-coded tier + BP badges on every offer card.
- **Flawless Victory +5 BP Bonus:** Winning a boss battle with all 6 Pokémon surviving (0 fainted) awards **+5 bonus BP** (`11 BP` total) in both the in-battle victory text and the Rewards Shop.
- **Compact Red Enemy Team Strip & Auto-Mega Single Foe:** Replaced the opponent dropdown with a compact red-tinted enemy team strip directly beneath your team strip at the same full width. When the opponent only has one Mega Stone holder, the `Foe Mega` toggle is hidden and Mega Evolution is assumed ON from the start.
- **EV/IV 510 Cap Fix & Seed Randomize on Exit:** Fixed the Train tab blocking `Apply EV / IV changes` on Pokémon spawned with 510 EVs (`508` → `510` cap). Clicking **Save & exit** now randomizes the menu seed and starting boss.
- **Full 153-Boss Sprite Audit & Fixes:** Fixed all 5 mismatched boss sprites uncovered across the full roster — **Colress** (Black 2 OW `228`), **Byron & Candice** (Platinum OW swap `111`/`110`), **N** (Black 2 OW `109`), and **Marlon** (Black 2 battle portrait `119`).

## v15 · Checkpoint 17

Use Check update → Apply update → Import v15 and choose `Frontier-Game-v15.zip`. Existing runs keep their original ROM (`v16.js` preserved for v14 saves).

- **Battle Points (BP) Victory Reward & Shop HUD:** After a boss finishes their defeat speech, the in-battle reward box now awards **BP** (`You got X BP for winning!`) matching your surviving Pokémon instead of prize money. The Rewards Shop now displays a golden Battle Frontier **BP badge** (`◆ X BP`) and uses **BP** across every upgrade, bank, and revive button.
- **Foe Mega Preview & Move Ribbon Reset:** Added a `Foe Mega` toggle (default ON whenever the opponent holds its matching Mega Stone) and auto-closing move/ability ribbons when switching Pokémon.

## v14 · Checkpoint 16

Use Check update → Apply update → Import v14 and choose `Frontier-Game-v14.zip`. Existing runs keep their original ROM (`v15.js` preserved for v13 saves).

- **1-Point Nature Change (`Nature` tab):** Spend 1 point in the Rewards Shop to change any party Pokémon's nature (all 25 natures grouped by `+Atk / +SpA / +Spe / +Def / +SpD / Neutral`, with live Lv. 100 stat delta preview).
- **Popular Move Sorting:** Rewards Shop Move Picker now defaults to **Popular** sorting ranked by Smogon NatDex competitive usage (with `#1–#12` rank badges alongside `Power ↓`, `A–Z`, and `Type`).
- **Fast-After-Mega (`▲ M·Fast`) Badge:** When a slower Pokémon outspeeds and KOs after Mega Evolution, its roster card shows `▲ M·Fast` paired with `M·KO` / `M·KO?` (and `Faster & KO after Mega` in Dealt).

## v13 · Checkpoint 15

Use Check update → Apply update → Import v13 and choose `Frontier-Game-v13.zip`. Existing runs keep their original ROM (`v14.js` preserved for v12 saves).

- **Boss Defeat Speeches & Shop Transition Fade:** All 153 bosses now deliver authentic in-battle defeat speeches when beaten (sliding back in and waiting for A, just like the main-series games), followed by a smooth fade into the Rewards Shop.
- **Black & White · Dreamyard Shop Music:** Extracted `SEQ_BGM_D_01` (Dreamyard) from Pokémon Black & White with a seamless loop as the new default Rewards Shop theme, while keeping the live shop music picker with all 14 Frontier/facility themes + Silent.
- **Wider Desktop UI, Larger Team Cards & Color-Coded Speed Pills:** Expanded the desktop docked viewport and widened the Teams side panel with larger Pokémon boxes (`52–58px` sprites), replaced tiny speed arrows with color-coded `▲ Fast` / `▼ Slow` / `= Tie` pills, replaced the Mute button text with the live song title (`♪ <Song Name>` / `🔇 <Song Name>`), removed strikethrough from dead opponents while keeping dimmed sorting, excluded delayed moves (`Future Sight`, `Doom Desire`) from top KO flags, and factored natural critical hit probability into every move's KO%.

## v12 · Checkpoint 14

Use Check update → Apply update → Import v12 and choose `Frontier-Game-v12.zip`. Existing runs keep their original ROM. Start a new run for progressive boss difficulty and the expanded tutor. Keep `v13.js` for v11 saves.

- **Progressive Boss Difficulty (Original Teams Locked):** Every boss keeps its exact original 6 Pokémon and signature Ace with zero hidden stat boosts, while scaling progressively across Frontier rounds:
  - **Rounds 1–2:** Baseline sets + `AI_FLAG_TRY_TO_2HKO` & `AI_FLAG_SMART_TERA`.
  - **Rounds 3–4 (Tactical):** Upgraded competitive held items across the team + party-aware/PP-stall-aware switch prediction (`KNOW_OPPONENT_PARTY`, `ASSUME_STAB`, `ASSUME_STATUS_MOVES`, `WEIGH_ABILITY_PREDICTION`, `PP_STALL_PREVENTION`, `PREDICT_SWITCH`).
  - **Rounds 5–6 (Master):** Back 3 Pokémon (including the Ace) upgrade to full Smogon NatDex competitive movesets, items, abilities, natures, and EV spreads (preserving Mega Stones/Z-Crystals on the Ace) + `OMNISCIENT` incoming-mon prediction (`PREDICT_INCOMING_MON`).
  - **Rounds 7+ (Apex):** Full 6-Pokémon Smogon NatDex competitive sets + `PREDICT_MOVE` & `ACE_POKEMON`.
- **Shop Music Selector:** Switched the default Rewards Shop music from Platinum Battle Factory to **Emerald · Battle Tower**, and added a live-switching **♪ Shop Music** picker in the Rewards Shop header with 13 bundled Frontier/facility themes (Emerald Tower/Factory/Dome/Palace/Arena/Pike, Platinum Tower/Castle/Hall/Arcade/Factory, Black 2 Battle Subway, Kalos Battle Maison) plus Silent.
- **Expanded Gen 8/9 Move Tutor, Item Icons & Competitive Rankings:** Added Gen 8/9 TM/TR/Tutor learnsets (e.g., Archeops Dual Wingbeat), ranked shop items by Smogon NatDex singles usage, added held item icons on the team strip, fixed Mega preview ability descriptions and move-list scrolling, and switched IndexedDB pack storage to `Blob` for >128 MB packages.


Frontier keeps one automatic checkpoint per installation. Save & exit before closing for the latest state. Start a single battle or daily battle without replacing the checkpoint. A confirmed new Frontier overwrites it. Losing ends the run. App updates preserve the database, but clearing site data, removing the app or device storage eviction can erase it. The import ZIP does not contain your run.

## Version 11

Keep your existing icon. Use Check update → Apply update → Import v11 and pick `Frontier-Game-v11.zip` once. Older checkpoints (v1–v10) stay intact and load their original ROMs offline.

- **Showdown-Style Move Picker:** Upgraded the Rewards Shop **Move** tab from a plain dropdown to a searchable, filterable Showdown-style move table with type-colored slot pills, `All / Physical / Special / Status / STAB` filters, `Power ↓ / A–Z / Type` sorting, type & category badges, Power/Accuracy columns, and full move effect descriptions.
- **Party Menu Duplicate Fix:** Fixed `DailyInspect` to match the active battler by unique `personality` instead of raw battle party index, preventing the active Pokémon from duplicating over a fainted teammate in the side panel while the in-game Pokémon party menu is open.
- **Per-Hit Accuracy Modeling (Population Bomb, Triple Axel, Triple Kick):** Models exact stop-on-miss per-hit accuracy (including Wide Lens ×1.1, Compound Eyes, and Loaded Dice) so both expected damage and KO chance are accurate.
- Internal checkpoint version 13 uses `pack-v13`. Keep `v12.js` (`pack-v12`) intact for v10 saves.

## Version 10

Keep your existing icon. Use Check update → Apply update → Import v10 and pick `Frontier-Game-v10.zip` once. Older checkpoints (v1–v9) stay intact and load their original ROMs offline.

- **In-Game Art-Style EV/IV Train Screen (1 pt):** Visual stat screen with nature `▲`/`▼` indicators, live Lv. 100 stat bars and deltas, EV sliders/inputs (`0–252`, `508` total), IV editors (`0–31` with quick `0`/`31` toggle and live Hidden Power type), and quick Clear/Max/Reset controls — spend 1 point to apply all custom EV/IV edits at once.
- **1-Stage Evolution (2 pts), Banked Points & 5-Point Revive:** New **Evolve** tab lets any NFE Pokémon evolve by 1 stage for 2 points (including branching evolution picker & live stat-boost preview). Unspent Rewards Shop points automatically bank across rounds, and if you lose a Frontier battle with 5+ banked points, you can spend 5 points to fully heal your party and rematch the same boss.
- **Pre-Battle Arena Lineup, Platinum Shop Music & Parental Bond Fix:** Arena team panel matches the in-battle UI (without damage calculations, with Make lead & Swap position, docked on desktop and modal on mobile), plays Pokémon Platinum's Battle Factory music (`SEQ_PL_BF_FACTORY`) while in the Rewards Shop, and fixes Mega Kangaskhan's Parental Bond breaking Focus Sash/Sturdy in the KO calculator.
- Internal checkpoint version 12 uses `pack-v12`. Keep `v11.js` (`pack-v11`) intact for v9 saves.

## Version 9

Keep your existing icon. Use Check update → Apply update → Import v9 and pick `Frontier-Game-v9.zip` once. Older checkpoints (v1–v8) stay intact and load their original ROMs offline.

- **All 20 Kalos Battle Sprites & Arena Chibis Redone:** Rebuilt every Kalos trainer (Diantha, Wikstrom, Malva, Drasna, Siebold, Viola, Grant, Korrina, Ramos, Clemont, Valerie, Olympia, Wulfric, Lysandre, Serena, Calem, Nita, Evelyn, Dana, Morgan) in chunky Nintendo DS Gen 4/5 pixel art for both 80×80 battle portraits and 32×32 DS-style arena chibis.
- **Drayden & Serena Sprite Fixes:** Fixed Drayden's Black 2 overworld sprite (slot 162 instead of Team Plasma Grunt), upgraded Serena's overworld sprite (white collared shirt, red pleated skirt, honey-blonde hair, red fedora), and fixed Serena's battle backsprite eye color.
- **Daily Red Golden Shiny Indicator & Pre-Battle Lineup:** Restored Daily Red's golden 3-sparkle pixel badge on shiny Pokémon everywhere, upgraded the pre-battle arena lineup panel to match the in-battle UI (with Make lead & Swap position, docked on desktop and modal on mobile), and added Pokémon Platinum's Battle Factory music (`SEQ_PL_BF_FACTORY`) while in the Rewards Shop.
- Internal checkpoint version 11 uses `pack-v11`. Keep `v10.js` (`pack-v10`) intact for v8 saves.

## Version 8

Keep your existing icon. Use Check update → Apply update → Import v8 and pick `Frontier-Game-v8.zip` once. Older checkpoints (v1–v7) stay intact and load their original ROMs offline.

- **Rewards Shop Details & Item Equip:** Clicking any party member or Recruit offer now displays its full details card (sprite, types, nature, ability + description, item + description, computed Lv. 100 stats + EVs, and 4 type-colored move cards). A new **Item** tab (1 pt) lets you equip a competitively viable item tailored to each Pokémon (including its Mega Stone in Mega mode, Eviolite for NFE, Booster Energy for Paradox, status/consumable synergies, and role-matched staples).
- **Matchup Panel & Controls Polish:** Type-tinted move cards, game-style green/yellow/red HP bars with embedded `%` and HP values, live Mega preview before moving, purple `M·KO` / `M·KO?` badges for Mega-only KOs (automatically disabled once a teammate has Mega Evolved), dead enemies sorted to the bottom of the opponent list with strikethrough text, bench/Mega Intimidate auto-applied, slower-mon `↓ KO` / `↓ KO?` badges, explicit `0% KO (Sash)` / `(Sturdy)` / `(Disguise)` / `(Ice Face)` survive labels, Frontier-first menu where the random seed also picks the starting boss, and PC `WASD` + `Space` controls.
- Internal checkpoint version 10 uses `pack-v10`. Keep `v9.js` (`pack-v9`) intact for v7 saves.

## Version 7

Keep your existing icon. Use Check update → Apply update → Import v7 and pick `Frontier-Game-v7.zip` once. Older checkpoints (v1–v6) stay intact and load their original ROMs offline.

- **Regional Female Protagonists Everywhere:** Both the 32×32 GBA overworld walking/running sprite and the 5-frame battle backsprite now match the boss's region (`Leaf` in Kanto, `Lyra` in Johto, `May` in Hoenn, `Dawn` in Sinnoh, `Rosa` / `Hilda` in Unova, `Serena` in Kalos, `Selene` in Alola).
- **Upgraded Arena Chambers:** Architectural fluted columns, hanging regional banners, stepped boss dais, woven runner carpets, Mt. Silver starry mountain summit with snowdrifts, Johto lanterns, Kalos stained-glass arches, Unova neon wall rails, and Alola flame braziers.
- **Audio Loop-Seam Tuning:** Phase-aligned FFT cross-correlation across DS/GBA/X encounter and venue loops plus smoother raised-cosine crossfades and 22 ms BCSTM tapers across all 135 music tracks.
- Internal checkpoint version 9 uses `pack-v9`. Keep `v8.js` (`pack-v8`) and `v7.js` (`pack-v7`) intact for v6 saves.

## Version 6

Keep your existing icon. Use Check update → Apply update → Import v6 and pick `Frontier-Game-v6.zip` once. Older checkpoints (v1–v5.1) stay intact and load their original ROMs offline.

- **Smooth 60 FPS Overworld Arena & Joystick:** Hold the joystick or arrow keys to walk smoothly tile-by-tile (push to outer ring or hold B to run) with full walking/running animations across 7 region-themed chambers. May is the overworld player.
- **Battle intros** Full plays arena music on arrival and the encounter cue during dialogue. Each page advance clicks. The battle theme starts with the Black 2 style VS banner. Red’s summit remains silent until the confirmation sound and battle theme. The 153 bosses face their region’s female protagonist. VS Only skips the conversation and encounter cue. Off goes straight to battle. If you installed an earlier v6 build, import the revised v6 ZIP once for the room music, dialogue sounds, Selene and the Platinum font. Existing runs remain compatible.
- Internal checkpoint version 8 uses `pack-v8` (fixing the battle intro floor seam, VS banner overhang, and adding 58 verified original-game venue tracks). Keep `v7.js` (`pack-v7`) and `v6.js` (`pack-v6`) intact for earlier saves.

## Version 5.1

Keep your existing icon. Use Check update → Apply update → Import v5.1 and pick the private ZIP once. Start a single battle to see the larger portraits without losing your streak. Continuing an old checkpoint loads its original game version.

112 opponents now use 80×80 sprites on the battle screen. The others retain their original 64×64 art. The arena uses separate small characters. Full-resolution illustration sheets are excluded. Internal checkpoint version 6 uses pack-v6. Keep the v5 manifest and pack-v5 intact.

## Version 5

Keep your installed icon. Choose Check update → Apply update → Import v5. Select `Frontier-Game-v5.zip` once. Older runs (v1–v4) keep their original engine and resume cleanly offline.

All 153 opponents now have authentic trainer portraits (no ace-Pokémon placeholders), including Cynthia-style 2D pixel-art sprites for the 24 Kalos/Alola 3D-model bosses and corrected Unova/Kalos portraits. Every boss now plays its regional/character battle theme through Web Audio at normal speed (unaffected by 2×/4× fast-forward) with intro-preserving seamless looping.

Keep `v4.js` and `pack-v4` for existing v4 saves. V5 uses `pack-v5`. Do not replace the published v5 hash on future releases.

## Version 4

Keep your installed icon. Choose Check update → Apply update → Import v4. Select the matching private ZIP. Older runs keep their original engine and opponents. Use Single battle to try the new opponents without overwriting your Frontier checkpoint. New Frontier starts a fresh streak with your selected opponent and advances through the roster after wins.

The regional selector has 153 choices. Red and Cynthia are shortcuts. Thirty opponents use their ace as the icon. Teams are adapted for level 100 singles, and several regions use substitute music. In Touch mode drag the joystick to walk or press Battle. Each Lineup move card expands for its effect. Info opens battle status or move help. Prev and Next cycle battlers on the detail screen. The calculator uses 16 engine rolls on supported active attacks. Conditional effects and other predictions can still differ.

Keep v3.js and pack-v3 for existing saves. V4 uses pack-v4. Do not replace the published v4 hash on future releases.

## Maintenance

Use a new frontier-shell version in sw.js for each release. Keep the IndexedDB name, Pages path, packed ROM, and mGBA version stable. Checkpoint compatibility depends on the emulator core and ROM. Keep the import ZIP private. pack.js contains only the length, checksum and byte offsets for this exact package. The importer does not extract arbitrary ZIP entries. Test offline resume and reward restoration before release.

The emulator and calculator notices are in vendor/licenses.txt. This is an unofficial fan project.

## Version 2

Keep the installed icon. Check update → Apply update → Import v2. Import the private game ZIP once from Files. The original archive remains in the pack record so an existing run can finish on its original engine. New games use pack-v2. Resume reads the saved build and mechanic. Clearing website data loses both archives and the checkpoint.

Red and Cynthia share modern rules. Pick Classic, Mega Evolution, Dynamax or Terastallization before a new run. A compatible move screen offers the mechanic button. Start also toggles it. Mega teams include a stone holder. Use the same seed and mode to recreate a team. Rentals cover generations 1–9 with a minimum base stat total and attack quality checks.

Touch mode supports tapping battle actions, moves, party slots and switch options. Swipe for directions on other screens. Buttons restores the pad. Team pauses play. Tap a move for details, or the ability and item for descriptions and stats. Damage, speed order and KO chances are planning estimates. Conditional effects, multi-hit counts and switch-ins can differ in the ROM.

For maintainers, the ROM-to-web mailbox extends the v1 prefix after byte 2873. Keep the v1 import manifest in legacy.js. Never change a published pack in place. The next ROM release needs a separate store key and manifest. Keep the public repo limited to the launcher, emulator and calculator. The Windows project has the private build notes.

## Version 3

Keep the icon installed. Apply the launcher update, then use Import v3 and choose Frontier-Game-v3.zip once. V1 and v2 runs resume with their original packs. New runs start in the arena. Lineup changes party order, Battle skips walking, and A starts combat next to the trainer. Set style removes the free switch prompt. Switch manually on your turn. Enemy switch, incoming teammate and attack prediction unlock at rounds 3, 5 and 7.

The desktop panel docks at 1000 × 530 CSS pixels and above. Dealt and Taken show expected damage on a hit, range and hit chance. KO? indicates a faster teammate with a possible knockout. KO includes modeled accuracy. Priority, special move conditions and unseen effects can alter outcomes. Engine estimates appear for supported active attacks. The browser calculator supplies remaining previews.

Back up run exports one private .frontier file. Restore run loads it after validation and confirmation. Keep the matching game archive separately. V3 uses pack-v3, v2 uses pack-v2, v1 uses pack. Every future ROM needs its own version, manifest and key. Keep all game archives private.
