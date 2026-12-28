# Frontier

[Open Frontier](https://knightwik.github.io/frontier-app/) in Safari. Use Share → Add to Home Screen. Open the new icon while online and select the original Frontier-Game.zip in Files. Wait for Offline ready before disconnecting.

The installer validates the exact archive and stores the files locally in IndexedDB. No upload, remote game hosting or tunnel is involved. The ROM, artwork, trainer themes, and game-specific names are deliberately absent from this repository.

Frontier keeps one automatic checkpoint per installation. Save & exit before closing for the latest state. Start a single battle or daily battle without replacing the checkpoint. A confirmed new Frontier overwrites it. Losing ends the run. App updates preserve the database, but clearing site data, removing the app or device storage eviction can erase it. The import ZIP does not contain your run.

## Maintenance

Use a new frontier-shell version in sw.js for each release. Keep the IndexedDB name, Pages path, packed ROM, and mGBA version stable. Checkpoint compatibility depends on the emulator core and ROM. Keep the import ZIP private. pack.js contains only the length, checksum and byte offsets for this exact package. The importer does not extract arbitrary ZIP entries. Test offline resume and reward restoration before release.

The emulator and calculator notices are in vendor/licenses.txt. This is an unofficial fan project.
