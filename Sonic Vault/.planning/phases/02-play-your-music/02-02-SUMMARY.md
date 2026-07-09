---
phase: 02-play-your-music
plan: 02
subsystem: Browse + Playlists + Settings
tags: [riverpod, navigation, playlists, shared-preferences, settings]
requires: [Phase 02 Plan 01 — Providers + Library]
provides: [Browse filtered navigation, Playlist CRUD with dialogs, Settings volume + folder wiring]
affects:
  - lib/features/browse/views/
  - lib/features/playlists/views/
  - lib/features/settings/views/
tech-stack:
  added: [shared_preferences for volume/folder persistence]
  patterns: [ConsumerStatefulWidget for settings state, two-mode listing→filtered views, reactive playlist song counts]
key-files:
  created:
    - lib/features/browse/views/artist_songs_view.dart
    - lib/features/browse/views/album_songs_view.dart
    - lib/features/browse/views/genre_songs_view.dart
    - lib/features/playlists/views/playlist_detail_view.dart
    - lib/features/playlists/views/create_playlist_dialog.dart
  modified:
    - lib/features/browse/views/browse_view.dart
    - lib/features/playlists/views/playlists_view.dart
    - lib/features/settings/views/settings_view.dart
decisions:
  - "Two-mode views for browse categories: listing view first, then filtered songs on selection"
  - "GenreSongsView uses client-side filtering (no DAO method exists for genre queries)"
  - "Playlist song counts computed reactively via playlistSongsProvider inside each card Consumer"
  - "SettingsView converted to ConsumerStatefulWidget for SharedPreferences + volume state"
  - "AllSongsView embedded as private widget in browse_view.dart (not a separate file)"
  - "Crossfade, shuffle default, repeat mode left as TODO placeholders (Phase 3)"
metrics:
  start_time: "2026-07-09T14:XX:XXZ"
  end_time: "2026-07-09T14:XX:XXZ"
  duration_minutes: ~20
  files_created: 5
  files_modified: 3
  commits: 3
---

# Phase 02 Plan 02: Browse + Playlists + Settings Summary

**One-liner:** Wired the Browse, Playlists, and Settings tabs to Riverpod data sources — browse cards navigate to filtered song views, playlist CRUD with dialogs works against the database, and the volume slider now controls AudioService with SharedPreferences persistence.

---

## What Was Built

### Task 1: BrowseView with Filtered Navigation (4 files)

Created three two-mode views and updated the browse hub:

| View | Mode 1 (Listing) | Mode 2 (Filtered) |
|------|-------------------|-------------------|
| `ArtistSongsView` | Artists list from `allArtistsProvider` | Songs by artist via `songsByArtistProvider` |
| `AlbumSongsView` | Distinct albums from `allSongsProvider` | Songs by album via `songsByAlbumProvider` |
| `GenreSongsView` | Genres derived from Song.genre field | Client-side genre filtering |
| `AllSongsView` | (inline in browse_view.dart) | All songs from `allSongsProvider` |

- **BrowseView** updated with wired `onTap` callbacks using `Navigator.push` (no GoRouter routes needed for these modal drill-downs)
- Search IconButton removed from BrowseView AppBar (single search entry point in Library tab)
- Each filtered view uses `SongListSkeleton` for loading state and `SongTile` for song display

### Task 2: PlaylistsView with CRUD Operations (3 files)

| File | Purpose |
|------|---------|
| `playlists_view.dart` | Real playlist list from `allPlaylistsProvider` with loading/empty/populated states |
| `playlist_detail_view.dart` | Songs within a playlist, delete action, add-song placeholder |
| `create_playlist_dialog.dart` | AlertDialog with TextFormField, validation (non-empty, max 100 chars) |

**Playlist features:**
- **List:** Cards with playlist icon, name, reactive song count, chevron
- **Create:** AppBar + FAB → dialog → UUID v4 id → `PlaylistDao.insertPlaylist` → `ref.invalidate(allPlaylistsProvider)`
- **Detail:** AppBar with playlist name, song list via `playlistSongsProvider`, delete with confirmation
- **Delete:** Long-press on list or delete icon in detail → confirmation dialog → `PlaylistDao.deletePlaylist(id)` → invalidate → pop
- **Add Songs:** Placeholder snackbar (Phase 3)

### Task 3: SettingsView Wiring (1 file, major update)

**Before:** Static stubs — volume `onChanged: (_){}`, music folder `onTap: (){}`, shuffle/repeat `onChanged: (_){}`

**After:**
- **Volume Slider:** Controls `AudioService.setVolume()`, persists to `SharedPreferences` (`default_volume` key), percentage label next to slider, 20-step granularity (5% increments)
- **Music Folder:** Shows stored path from `SharedPreferences` (`music_folder_path` key), `onTap` opens `FilePicker.platform.getDirectoryPath()`, triggers `libraryScanProvider.scanFolder(dirPath)` on selection
- **Crossfade:** Placeholder snackbar (Phase 3)
- **Shuffle by Default:** Placeholder snackbar (Phase 3)
- **Repeat Mode:** Placeholder snackbar (Phase 3)
- AppBar accent picker preserved unchanged

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Correctness] Missing `drift/drift.dart` import in create_playlist_dialog**
- **Found during:** Task 2 verification (flutter analyze)
- **Issue:** `create_playlist_dialog.dart` used `Value<T>()` from drift but only imported `app_database.dart` which doesn't re-export drift
- **Fix:** Added `import 'package:drift/drift.dart';`
- **Commit:** `ee10ac3` (amended before push)

**2. [Rule 2 - Code quality] Unused imports and variables**
- **Found during:** Task 1 & 2 verification
- **Issues:**
  - `album_songs_view.dart`, `genre_songs_view.dart`, `browse_view.dart`: unused `app_database.dart` imports
  - `playlist_detail_view.dart`, `playlists_view.dart`: unused `theme` local variables
- **Fix:** Removed unused imports and variables
- **Commits:** `b86a1b6`, `ee10ac3`

**3. [Rule 2 - Correctness] `use_build_context_synchronously` across async gap**
- **Found during:** Task 2 verification
- **Issue:** `create_playlist_dialog.dart` used `context.mounted` instead of `mounted` after `await` in State
- **Fix:** Changed `if (context.mounted)` to `if (mounted)`
- **Commit:** `ee10ac3`

### Plan Adjustments

| Plan Spec | What Changed | Reason |
|-----------|--------------|--------|
| `AlbumSongsView` as single-level filtered view | Implemented as two-mode view (album listing → filtered songs) | Consistent with the browse drill-down UX pattern across all three category views |
| `ArtistSongsView` as single-artist view | Implemented as two-mode view (artist listing → filtered songs) | Consistent UX — without a listing page, the artist card would need an intermediate navigation step anyway |
| `GenreSongsView` genre extraction | First genre from comma-separated field used for display; "Uncategorized" row for null/empty genres | Handles edge case of songs without genre metadata gracefully |

---

## Threat Model Compliance

| Threat | Disposition | Implementation |
|--------|-------------|----------------|
| T-02-05 (Tampering: playlist name) | Mitigate | `CreatePlaylistDialog` validates non-empty + max 100 chars via `FormState` validation |
| T-02-06 (DoS: deletePlaylist cascade) | Accept | Cascade delete is intentional — confirmation dialog shown before proceeding |
| T-02-07 (Info Disclosure: SharedPreferences) | Accept | Only stores `default_volume` (double) and `music_folder_path` (string) — no sensitive data |

---

## Commits

| Hash | Type | Description |
|------|------|-------------|
| `b86a1b6` | feat | Wire browse view with filtered navigation |
| `ee10ac3` | feat | Wire playlists view with CRUD operations |
| `3c83582` | feat | Wire settings volume slider and music folder |

---

## Files Created/Modified

### Created (5)
- `lib/features/browse/views/artist_songs_view.dart` (131 lines)
- `lib/features/browse/views/album_songs_view.dart` (162 lines)
- `lib/features/browse/views/genre_songs_view.dart` (196 lines)
- `lib/features/playlists/views/playlist_detail_view.dart` (148 lines)
- `lib/features/playlists/views/create_playlist_dialog.dart` (97 lines)

### Modified (3)
- `lib/features/browse/views/browse_view.dart` (old: 91 lines, new: 143 lines)
- `lib/features/playlists/views/playlists_view.dart` (old: 51 lines, new: 199 lines)
- `lib/features/settings/views/settings_view.dart` (old: 223 lines, new: 316 lines)

---

## Non-Goal Items (Deferred)

- **Add songs to playlist** → Phase 3 (Playback)
- **Playback from browse filtered views** → Phase 3 (Playback)
- **Crossfade duration picker** → Phase 3
- **Shuffle by default / Repeat mode default** → Phase 3
- **GoRouter routes for filtered views** → Phase 3 (not needed yet; simple Navigator.push suffices)
- **`flutter test`** — blocked by pre-existing infrastructure issue (space in path breaks `objective_c` native build hook)

---

## Known Stubs

- **playlist_detail_view.dart:** "Add Songs" button shows placeholder snackbar — actual multi-select song picker deferred to Phase 3
- **playlist_detail_view.dart:** Song tap shows placeholder snackbar — playback wiring deferred to Phase 3
- **settings_view.dart:** Crossfade, Shuffle by Default, Repeat Mode show placeholder snackbars — deferred to Phase 3

---

## Self-Check: PASSED

All 8 created/modified files exist on disk. All 3 commits verified in git log (`b86a1b6`, `ee10ac3`, `3c83582`). No unintended deletions. Flutter analyzer passes with zero warnings for all three feature directories.
