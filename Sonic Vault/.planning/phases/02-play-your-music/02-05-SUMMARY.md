# Plan 02-05 Summary: CR-02 Fix, Playlist Rename, WR Fixes

## Objective
Fix CR-02 (getFileExtension crash), add playlist rename, add concurrency guard, deduplicate delete dialogs.

## What Was Built

### Task 1: CR-02 + WR-01 fixes
- **getFileExtension** (`lib/core/utils/file_utils.dart`): Added guard against `lastIndexOf('.') < 0` — returns `''` for extensionless files instead of crashing
- **Concurrency guard** (`lib/providers/library_providers.dart`): Added `if (state.isScanning) return;` at top of `scanFolder()` to prevent double-tap overlapping scans
- **Tests**: Added 3 test cases for edge cases (extensionless, trailing dot, multiple dots) — all 109 tests pass

### Task 2: New dialogs
- **RenamePlaylistDialog** (`lib/features/playlists/views/rename_playlist_dialog.dart`): `ConsumerStatefulWidget` with pre-filled name, form validation (required, max 100 chars), uses `PlaylistsCompanion` with `updatePlaylist()`, invalidates `allPlaylistsProvider`
- **Shared delete dialog** (`lib/features/playlists/views/playlist_dialogs.dart`): `confirmDeletePlaylist()` function returns `Future<bool>`, handles delete + invalidate + pop

### Task 3: Wiring
- **PlaylistsView**: Long-press now shows bottom sheet popup with Rename and Delete options instead of direct delete dialog. Old `_confirmDelete` removed.
- **PlaylistDetailView**: AppBar now has Rename icon button (before Delete). `_confirmDelete` delegates to shared `confirmDeletePlaylist`, pops view on successful delete.

### Verification
- `flutter analyze lib/` — No issues found
- `flutter test` (109 tests) — All passed
