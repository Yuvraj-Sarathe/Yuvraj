---
phase: 02-play-your-music
verified: 2026-07-09T18:00:00Z
status: gaps_found
score: 7/15 must-haves verified
overrides_applied: 0
gaps:
  - truth: "User can scan a music folder and see songs appear in the library"
    status: failed
    reason: "FileUtils.getFileExtension() crashes on files without extensions (CR-02). scanDirectory calls isAudioFile -> getFileExtension. When a file has no '.' character, lastIndexOf returns -1 and path.substring(-1) throws RangeError. Any music folder containing extensionless files (Makefile, README, .hidden files) will crash the scan."
    artifacts:
      - path: "lib/core/utils/file_utils.dart"
        issue: "Line 37: getFileExtension does path.substring(lastIndexOf('.')) which crashes when no '.' found"
    missing:
      - "Guard against missing extension in getFileExtension (check dotIndex < 0 || dotIndex >= path.length - 1)"
  - truth: "User can create, rename, and delete playlists"
    status: failed
    reason: "Create and delete implemented, but rename functionality is missing entirely. The must_have explicitly requires 'rename'. No rename dialog, no rename action, no rename button exists anywhere in the playlist code."
    artifacts:
      - path: "lib/features/playlists/views/playlists_view.dart"
        issue: "No rename action in list tile or dialog"
      - path: "lib/features/playlists/views/playlist_detail_view.dart"
        issue: "No rename option in AppBar or body"
      - path: "lib/features/playlists/views/create_playlist_dialog.dart"
        issue: "Only create dialog exists; no edit/rename dialog"
    missing:
      - "Rename dialog or edit-in-place for playlist name"
      - "PlaylistDao.updatePlaylist wiring for name changes"
  - truth: "Tapping a song in Library starts playback and opens the player"
    status: failed
    reason: "CR-01: currentSongProvider and playerBarStateProvider are plain Provider<T> (non-reactive). They read sync getters from AudioService which never invalidates. PlayerView always shows 'No Track Selected' even when audio is actually playing. Audio plays internally (setQueue does load and play) but the UI is blind to the state change."
    artifacts:
      - path: "lib/providers/audio_providers.dart"
        issue: "Lines 33-36: currentSongProvider is Provider<SongRef?> - never updates after initial null"
      - path: "lib/features/player/views/player_view.dart"
        issue: "Lines 14-15: currentSong always null, hasSong always false - UI shows empty state"
  - truth: "Mini-player bar shows current song info (title, artist) and play/pause button"
    status: failed
    reason: "CR-01: playerBarStateProvider is a plain Provider, cached at initial value. currentSong is always null, isPlaying is always false. Mini-player always shows 'No Track' / 'Select a song' and play icon never toggles to pause."
    artifacts:
      - path: "lib/app.dart"
        issue: "Lines 148-149: playerBarStateProvider supplies stale data due to CR-01"
      - path: "lib/providers/audio_providers.dart"
        issue: "Lines 58-68: playerBarStateProvider reads sync getters from AudioService"
  - truth: "Mini-player play/pause toggles playback"
    status: failed
    reason: "CR-01: Mini-player play/pause button onPressed is gated on hasSong (state.currentSong != null). Since currentSong is always null from non-reactive provider, onPressed is always null - the button is disabled. User cannot toggle playback from mini-player bar."
    artifacts:
      - path: "lib/app.dart"
        issue: "Line 220-222: onPressed is null when hasSong is false (always, due to CR-01)"
  - truth: "Player view shows full controls: play/pause, next, previous, shuffle, repeat, seek bar"
    status: failed
    reason: "CR-01: All PlayerView transport controls are gated on hasSong (currentSong != null). Since currentSongProvider is a non-reactive Provider, hasSong is always false, and all onPressed callbacks are null. Controls are rendered but disabled."
    artifacts:
      - path: "lib/features/player/views/player_view.dart"
        issue: "Lines 64-163: All controls gated on hasSong which is always false (CR-01)"
      - path: "lib/providers/audio_providers.dart"
        issue: "currentSongProvider never updates (CR-01)"
  - truth: "Player view updates progress bar in real-time during playback"
    status: failed
    reason: "CR-01 cascade: While playbackPositionProvider and playbackDurationProvider (StreamProviders) technically emit values, the PlayerView gates all rendering on hasSong (currentSongProvider). Since hasSong is always false, the slider is disabled at value 0 and time labels show '0:00'."
    artifacts:
      - path: "lib/features/player/views/player_view.dart"
        issue: "Lines 63-96: Slider value, time labels, and enabled state all gated on hasSong"
  - truth: "Tapping mini-player bar navigates to full PlayerView"
    status: failed
    reason: "CR-01: Mini-player GestureDetector.onTap is gated on hasSong (state.currentSong != null). Since currentSong is always null from non-reactive provider, onTap is always null. Tapping the mini-player bar does nothing."
    artifacts:
      - path: "lib/app.dart"
        issue: "Line 152: onTap is null when hasSong is false (always, due to CR-01)"
---

# Phase 02: Play Your Music — Verification Report

**Phase Goal:** The user can scan their music folder, see songs in the library, browse by metadata, create playlists, and play songs.

**Verified:** 2026-07-09T18:00:00Z
**Status:** gaps_found
**Score:** 7/15 must-haves verified

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | User can scan a music folder and see songs appear in the library | ❌ FAILED | CR-02: `getFileExtension()` crashes on files without `.` (line 37, `file_utils.dart`). Any file without extension (Makefile, README) causes `RangeError` in `scanDirectory`. |
| 2 | Library view shows song list when songs exist, empty state when none | ✅ VERIFIED | `library_view.dart` handles 4 states: loading (SongListSkeleton), error (icon + retry), empty (EmptyState + Scan button), populated (ListView.builder with SongTile). |
| 3 | User can see and navigate between songs in the library | ✅ VERIFIED | `ListView.builder` with all songs. Search icon in AppBar (snackbar placeholder). Sort bottom sheet with 4 options. Pull-to-refresh. |
| 4 | Song tiles show title, artist, album, duration | ✅ VERIFIED | `song_tile.dart`: title (13sp), subtitle shows "artist · album", trailing shows formatted duration via `FileUtils.formatDuration`. |
| 5 | User can browse music by Artists, Albums, and Genres from the Browse tab | ✅ VERIFIED | `browse_view.dart`: 4 `_BrowseCard` widgets with icons and wired `onTap` to `ArtistSongsView`, `AlbumSongsView`, `GenreSongsView`, `_AllSongsView`. |
| 6 | Tapping a browse category shows filtered songs (e.g., songs by a specific artist) | ✅ VERIFIED | ArtistSongsView: artists list → filtered by artist via `songsByArtistProvider`. AlbumSongsView: albums list → filtered by album. GenreSongsView: genres list → client-side filtered. |
| 7 | User can create, rename, and delete playlists | ❌ FAILED | Create implemented (`create_playlist_dialog.dart` with validation, UUID, `PlaylistDao.insertPlaylist`). Delete implemented (confirmation dialog, `PlaylistDao.deletePlaylist`). **Rename is NOT implemented** — no rename dialog or action exists anywhere. |
| 8 | User can view songs inside a playlist | ✅ VERIFIED | `playlist_detail_view.dart`: loads playlist songs via `playlistSongsProvider`, shows SongTile list, empty state with "Add Songs" button, delete action. |
| 9 | User can change default volume in Settings | ✅ VERIFIED | `settings_view.dart`: Slider with 20-step granularity, calls `audioServiceProvider.setVolume()`, persists to `SharedPreferences` (`default_volume` key), shows percentage label. |
| 10 | Tapping a song in Library starts playback and opens the player | ❌ FAILED | CR-01: `currentSongProvider` is non-reactive `Provider<T>`. PlayerView shows "No Track Selected" despite audio playing internally. User hears playback but UI shows empty state. |
| 11 | Mini-player bar shows current song info (title, artist) and play/pause button | ❌ FAILED | CR-01: `playerBarStateProvider` is non-reactive. Mini-player always shows "No Track" / "Select a song". Play icon never changes to pause. |
| 12 | Mini-player play/pause toggles playback | ❌ FAILED | CR-01: Button `onPressed` is gated on `hasSong` (from non-reactive provider). Button is always disabled — user cannot toggle playback from mini-player. |
| 13 | Player view shows full controls: play/pause, next, previous, shuffle, repeat, seek bar | ❌ FAILED | CR-01: All controls gated on `hasSong` which is always false. Controls rendered but all `onPressed` are null (disabled). |
| 14 | Player view updates progress bar in real-time during playback | ❌ FAILED | CR-01 cascade: Slider value gated on `hasSong`. Even though `positionVal`/`durationVal` (StreamProviders) emit real values, slider shows 0 and is disabled. Time labels show "0:00". |
| 15 | Tapping mini-player bar navigates to full PlayerView | ❌ FAILED | CR-01: `GestureDetector.onTap` gated on `hasSong`. Always null. Tapping mini-player bar does nothing. |

**Score:** 7/15 truths verified

## Critical Findings

### CR-01: Playback state providers are non-reactive — entire playback UI is broken (BLOCKER)

**Severity:** BLOCKER — affects 6 of 15 must-haves (truths 10-15).

**Root cause:** Four providers in `lib/providers/audio_providers.dart` are declared as `Provider<T>` (non-reactive) but depend on dynamically changing state in `AudioService`:

| Provider | Type | Issue |
|----------|------|-------|
| `currentSongProvider` (line 33) | `Provider<SongRef?>` | Reads `service.currentSong` once (null), never updates when song changes |
| `isShuffledProvider` (line 39) | `Provider<bool>` | Reads `service.isShuffled` once, never updates |
| `repeatModeProvider` (line 45) | `Provider<RepeatMode>` | Reads `service.repeatMode` once, never updates |
| `playerBarStateProvider` (line 58) | `Provider<PlayerBarState>` | Reads all sync getters once, never updates |

Since `audioServiceProvider` is itself a `Provider<AudioService>` (singleton) that never invalidates, all dependent providers cache their initial values forever. The entire PlayerView and mini-player bar see only initial/default state.

**Impact chain:**
1. `currentSong` → always `null` → `hasSong` always false
2. Mini-player shows "No Track" → play/pause disabled → tap-to-navigate disabled
3. PlayerView shows "No Track Selected" → all controls disabled → slider at 0 → time labels "0:00"
4. Audio plays internally (`setQueue → _loadCurrent` works) but UI stays blind

### CR-02: FileUtils.getFileExtension() crashes on files without extension (BLOCKER)

**Severity:** BLOCKER — prevents scanning any music folder that contains extensionless files.

**File:** `lib/core/utils/file_utils.dart`, line 37:
```dart
static String getFileExtension(String path) {
    return path.substring(path.lastIndexOf('.')).toLowerCase();
}
```

When `path` has no dot (e.g., `Makefile`, `README`, `.hidden`), `lastIndexOf('.')` returns `-1`, and `path.substring(-1)` throws `RangeError`. This crashes the entire scan pipeline from `scanDirectory()` → `isAudioFile()` → `getFileExtension()`.

The scan method is wrapped in try-catch in `LibraryScanNotifier.scanFolder()`, so the crash would be caught and shown as "Scan failed: RangeError" error, but the scan would fail entirely rather than skipping the problematic file.

### Missing Feature: Playlist Rename

**Must-have:** "User can create, **rename**, and delete playlists"
**Reality:** Create and delete work. Rename has no implementation:
- No rename dialog exists
- No rename action in playlist list tile (only long-press shows delete)
- No rename option in playlist detail AppBar
- `PlaylistDao.updatePlaylist` exists but no code calls it for name updates

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/providers/database_providers.dart` | DAO providers (min 20 lines) | ✅ VERIFIED | 22 lines, 3 providers (appDatabase, songDao, playlistDao) |
| `lib/providers/song_providers.dart` | Song query providers (min 30 lines) | ✅ VERIFIED | 48 lines, 8 providers (allSongs, recent, favorite, search, byArtist, byAlbum, allArtists, count) |
| `lib/providers/playlist_providers.dart` | Playlist providers (min 20 lines) | ✅ VERIFIED | 21 lines, 3 providers (allPlaylists, playlistSongs, count) |
| `lib/shared/widgets/song_tile.dart` | Song tile widget (min 40 lines) | ✅ VERIFIED | 78 lines, accepts all required props, renders title/artist/album/duration |
| `lib/features/library/views/library_view.dart` | Library wired to data (min 80 lines) | ✅ VERIFIED | 315 lines, all 4 states, scan flow, sort bottom sheet |
| `lib/features/browse/views/browse_view.dart` | Browse with navigation (min 60 lines) | ✅ VERIFIED | 134 lines, 4 cards navigate to filtered views |
| `lib/features/browse/views/artist_songs_view.dart` | Artist filtered list (min 50 lines) | ✅ VERIFIED | 92 lines, two-mode listing→filtered |
| `lib/features/browse/views/album_songs_view.dart` | Album filtered list (min 50 lines) | ✅ VERIFIED | 106 lines, two-mode with song counts |
| `lib/features/playlists/views/playlists_view.dart` | Playlist CRUD (min 80 lines) | ✅ VERIFIED | 180 lines, create/delete flows, reactive song counts |
| `lib/features/playlists/views/playlist_detail_view.dart` | Playlist song list (min 60 lines) | ✅ VERIFIED | 127 lines, songs display, delete action |
| `lib/providers/audio_providers.dart` | Audio state providers (min 50 lines) | ⚠️ STUB-LIKE | 100 lines but 4 of 10 providers are non-reactive (CR-01). Existence verified, function broken. |
| `lib/features/player/views/player_view.dart` | Player with controls (min 200 lines) | ⚠️ STUB-LIKE | 220 lines but all controls rendered disabled due to CR-01 |
| `lib/app.dart` | Mini-player bar wired (min 80 lines) | ⚠️ STUB-LIKE | 325 lines but mini-player always shows empty state due to CR-01 |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `song_providers.dart` | `SongDao.getAllSongs` | `FutureProvider` watch | ✅ WIRED | `ref.watch(songDaoProvider)` → `dao.getAllSongs()` |
| `LibraryView` | `allSongsProvider` | `ref.watch` | ✅ WIRED | `ref.watch(allSongsProvider)` line 23 |
| `library_scan` | `scanDirectory` | import + call | ✅ WIRED | `FileUtils.scanDirectory(dirPath)` in library_providers.dart line 56 |
| `library_scan` | `batchInsertSongs` | batch insert | ✅ WIRED | `dao.batchInsertSongs(companions.sublist(i, end))` lines 96-102 |
| `BrowseView` | `allArtistsProvider` / `allSongsProvider` | `ref.watch` | ✅ WIRED | ArtistSongsView watches `allArtistsProvider`, AlbumSongsView watches `allSongsProvider` |
| `PlaylistsView` | `allPlaylistsProvider` | `ref.watch` | ✅ WIRED | `ref.watch(allPlaylistsProvider)` line 15 |
| `SettingsView` | `AudioService.setVolume` | `ref.read` + call | ✅ WIRED | `ref.read(audioServiceProvider).setVolume(volume)` line 41 |
| `app.dart _MiniPlayerBar` | `AudioService` | `ref.watch(playerBarStateProvider)` | ❌ NOT_WIRED | Provider exists but is non-reactive (CR-01). The watch compiles but never reflects state changes. |
| `PlayerView` | `AudioService` | `ref.read/write` controls | ❌ NOT_WIRED | Controls call methods correctly but are all disabled because `hasSong` is always false (CR-01). |
| `SongTile onTap` | `AudioService.setQueue` | `ref.read` | ✅ WIRED | `ref.read(audioServiceProvider).setQueue(allSongRefs, startIndex: tappedIndex)` works correctly. Playback starts. |

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|-------------------|--------|
| `library_view.dart` | `songs` via `allSongsProvider` | `SongDao.getAllSongs()` via `FutureProvider` | ✅ YES — DB query returns actual songs | ✅ FLOWING |
| `song_tile.dart` | `song.title`, `song.artist`, etc. | `Song` data class from DB | ✅ YES — from DB via provider | ✅ FLOWING |
| `player_view.dart` | `currentSong` via `currentSongProvider` | `AudioService.currentSong` getter | ❌ NO — Provider caches null, never updates | ❌ DISCONNECTED (CR-01) |
| `player_view.dart` | `positionVal` via `playbackPositionProvider` | `AudioService.positionStream` (just_audio) | ✅ YES — Stream emits real position | ✅ FLOWING but gated on hasSong=false |
| `app.dart _MiniPlayerBar` | `state.currentSong` via `playerBarStateProvider` | `AudioService.currentSong` getter | ❌ NO — Provider caches null, never updates | ❌ DISCONNECTED (CR-01) |
| `playlist_detail_view.dart` | `songs` via `playlistSongsProvider` | `PlaylistDao.getPlaylistSongs()` JOIN query | ✅ YES — DB query returns actual songs | ✅ FLOWING |

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `flutter analyze` — no analyzer errors | `flutter analyze lib/` | ✅ No issues found | ✅ PASS |
| Number of test files | `Get-ChildItem test/*.dart -Recurse` | 9 test files | ✅ PASS |

Note: `flutter test` was blocked by a pre-existing infrastructure issue (space in path breaks objective_c native build hook) during plan execution. This is a pre-existing issue, not a regression from Phase 2.

## Requirements Coverage

No REQUIREMENTS.md file exists for this project. Requirement IDs were not specified in any plan's frontmatter (`requirements: []` in all three plans). Skipping requirements coverage check.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/core/utils/file_utils.dart` | 37 | Crash on missing file extension (`path.substring(lastIndexOf('.'))`) | 🛑 BLOCKER | Crashes scan for any directory with extensionless files |
| `lib/providers/audio_providers.dart` | 33-68 | 4 providers use `Provider<T>` for mutable state | 🛑 BLOCKER | Entire playback UI non-functional |
| `lib/core/audio/audio_service.dart` | 164-166 | Empty catch block swallows exceptions silently | ⚠️ WARNING | No visibility into playback failures |
| `lib/features/player/views/player_view.dart` | 201 | `File.existsSync()` blocking UI thread | ⚠️ WARNING | Can cause jank on slow filesystems |
| `lib/features/playlists/views/` | both | Delete confirmation dialog logic duplicated | ⚠️ WARNING | Maintenance risk |
| `lib/providers/library_providers.dart` | 51 | No concurrency guard in `scanFolder()` | ⚠️ WARNING | Race condition on double-tap scan |
| `lib/features/browse/views/genre_songs_view.dart` | 86-90 | Genre count recomputed inside ListView.itemBuilder | ℹ️ INFO | Performance concern for large libraries |
| `lib/features/playlists/views/playlist_detail_view.dart` | 21 | Loads all playlists to display one name | ℹ️ INFO | Minor inefficiency |

## Deferred Items

No deferred items identified — the gaps found (CR-01, CR-02, playlist rename) are not addressed in any later milestone phase.

- **Phase 3** (Cover Art & Equalizer) does not mention fixing provider reactivity
- **Phase 4** (Polish & Ship) mentions "edge case handling" but this is too vague to defer a crash bug and a fully broken playback UI

## Human Verification Required

| # | Test | Expected | Why Human |
|---|------|----------|-----------|
| 1 | Scan a folder with audio files and files without extensions | Scan completes, shows songs; extensionless files skipped gracefully | Can't test actual filesystem interaction without running the app |
| 2 | Verify accent color picker still works after Phase 2 changes | Settings accent picker opens and changes theme | Visual behavior — can't assert programmatically |
| 3 | Verify the app launches and tabs display correctly | App shows shell with 3 tabs + settings icon | Runtime behavior |
| 4 | Test that sorting bottom sheet works correctly in Library | Sort options selectable and songs reorder | UI interaction |

## Gaps Summary

**Blockers (must fix before proceeding to Phase 3):**

1. **CR-01: Non-reactive playback providers** — 4 `Provider<T>` instances in `audio_providers.dart` cache initial state forever. This breaks ALL playback UI: the player view, mini-player bar, transport controls, and navigation. The code review correctly classified this as BLOCKER. Fix: Convert to `StreamProvider` by adding a `StreamController` in `AudioService` that emits on `_currentIndex` / `_queue` changes, or use `ref.invalidate` on state changes.

2. **CR-02: `getFileExtension` crashes** — `path.substring(path.lastIndexOf('.'))` crashes on extensionless files, blocking the entire scan flow. Fix: Guard against `lastIndexOf` returning -1.

3. **Missing playlist rename** — Must-have requires "create, rename, and delete playlists" but rename is unimplemented. Fix: Add rename dialog/action that calls `PlaylistDao.updatePlaylist`.

---

_Verified: 2026-07-09T18:00:00Z_
_Verifier: OpenCode (gsd-verifier)_
