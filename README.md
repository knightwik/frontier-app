# Frontier

[Open Frontier](https://knightwik.github.io/frontier-app/) in Safari. Use Share → Add to Home Screen. Open the new icon while online and select Frontier-Game-v4.zip in Files. Wait for Offline ready before disconnecting.

The installer validates the exact archive and stores the files locally in IndexedDB. No upload, remote game hosting or tunnel is involved. The ROM, artwork, trainer themes, and game-specific names are deliberately absent from this repository.

Frontier keeps one automatic checkpoint per installation. Save & exit before closing for the latest state. Start a single battle or daily battle without replacing the checkpoint. A confirmed new Frontier overwrites it. Losing ends the run. App updates preserve the database, but clearing site data, removing the app or device storage eviction can erase it. The import ZIP does not contain your run.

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
