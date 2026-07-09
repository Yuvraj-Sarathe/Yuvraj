---
phase: 02-play-your-music
plan: 03
subsystem: Playback
tags: [riverpod, audio-service, playback, player-view, mini-player, transport-controls]
requires: [Phase 02 Plans 01+02 — Providers + Browse/Playlists]
provides: [Full playback wiring: song tap → queue → play, mini-player bar, PlayerView controls]
affects:
  - lib/providers/audio_providers.dart
  - lib/app.dart
  - lib/features/player/views/player_view.dart
  - lib/features/library/views/library_view.dart
  - lib/features/playlists/views/playlist_detail_view.dart
tech-stack:
  added: [StreamProvider for audio state, Provider for combined player bar state, SongToSongRef extension]
  patterns: [ConsumerWidget for reactive player bar, Consumer with StreamProvider unwrapping, GestureDetector for mini-player tap navigation]
key-files:
  created:
    - lib/providers/audio_providers.dart (100 lines)
  modified:
    - lib/app.dart (added imports + wired _MiniPlayerBar)
    - lib/features/player/views/player_view.dart (rewritten from stub to full controls)
    - lib/features/library/views/library_view.dart (wired song tap playback)
    - lib/features/playlists/views/playlist_detail_view.dart (wired song tap playback)
decisions:
  - "Used `StreamProvider<double>` for position/duration — reactive, auto-updates slider every 200ms"
  - "Combined `PlayerBarState` provider over individual streams for mini-player — fewer watchers, single rebuild"
  - "Unwrap StreamProvider values with `.asData?.value ?? 0.0` to avoid AsyncValue< double> in UI"
  - "Hide RepeatMode from material.dart import to resolve name clash with audio_service.dart RepeatMode"
  - "Mini-player uses GestureDetector for tap-to-navigate (not InkWell — avoids splash overlap with controls)"
metrics:
  start_time: "2026-07-09T15:00:00Z"
  end_time: "2026-07-09T15:15:00Z"
  duration_minutes: ~15
  files_created: 1
  files_modified: 4
  commits: 3
---

# Phase 02 Plan 03: Playback Wiring Summary

**One-liner:** Wired the entire Playback UX — song taps from Library and Playlists set the AudioService queue and navigate to PlayerView; the mini-player bar shows current track with play/pause/prev/next; PlayerView has full transport controls with real-time progress, shuffle, and repeat.

---

## What Was Built

### Task 1: `audio_providers.dart` — Reactive Playback State (new file, 100 lines)

| Provider | Type | Source |
|----------|------|--------|
| `playbackPositionProvider` | `StreamProvider<double>` | `AudioService.positionStream` |
| `playbackDurationProvider` | `StreamProvider<double>` | `AudioService.durationStream` |
| `isPlayingProvider` | `StreamProvider<bool>` | `AudioService.playerStateStream` |
| `processingStateProvider` | `StreamProvider<ProcessingState>` | `AudioService.playerStateStream` |
| `currentSongProvider` | `Provider<SongRef?>` | `AudioService.currentSong` (sync) |
| `isShuffledProvider` | `Provider<bool>` | `AudioService.isShuffled` (sync) |
| `repeatModeProvider` | `Provider<RepeatMode>` | `AudioService.repeatMode` (sync) |
| `volumeProvider` | `StreamProvider<double>` | `AudioService.volumeStream` |
| `playerBarStateProvider` | `Provider<PlayerBarState>` | Combines all for mini-player |
| `PlayerBarState` | Data class | Bundles currentSong, isPlaying, position, duration, isShuffled, repeatMode |
| `SongToSongRef` | Extension | `Song.toSongRef()` → `SongRef` conversion |

### Task 2: Mini-Player Bar + Library Song Tap

**`app.dart` — `_MiniPlayerBar`:**
- Converted from `StatelessWidget` to `ConsumerWidget`
- Reads `playerBarStateProvider` for current song, play state
- Shows song title/artist (or "No Track"/"Select a song" when empty)
- Play/pause button: icon changes between play_arrow/pause, calls `togglePlayPause()`
- Previous/next buttons wired to `audioService.previous()` / `audioService.next()`
- All controls disabled when no song is loaded
- Tapping the bar (when song loaded) navigates to `/player`

**`library_view.dart` — Song Tap:**
- `_buildSongList` onTap: converts all visible songs to `SongRef`, calls `audioService.setQueue()` with startIndex at tapped position, navigates to `/player`
- Imports `audio_service.dart`, `audio_providers.dart`, `go_router`

### Task 3: PlayerView + Playlist Song Tap

**`player_view.dart` — Full Rewrite:**
- **AppBar:** "Now Playing" title, queue button placeholder (Phase 3)
- **Album Art:** `_AlbumArt` widget — shows `Image.file(File(coverArtPath))` if cover exists, otherwise `music_note` placeholder icon
- **Song Info:** Title from `currentSongProvider`, artist from same
- **Progress:** `Slider` wired to `playbackPositionProvider` and `playbackDurationProvider`, `onChanged` calls `audioService.seek()`; formatted time labels via `FileUtils.formatDuration`
- **Shuffle:** `IconButton` with primary color when active, `onPressed` → `toggleShuffle()`
- **Previous:** `onPressed` → `previous()`
- **Play/Pause:** Circular container, icon toggles between play_arrow/pause, `onPressed` → `togglePlayPause()`
- **Next:** `onPressed` → `next()`
- **Repeat:** `IconButton` with `repeat_one` for RepeatMode.one, primary color when not off, `onPressed` → `cycleRepeatMode()`
- **Empty State:** When `currentSong == null`, shows existing placeholder text with all controls disabled

**`playlist_detail_view.dart` — Song Tap:**
- Same pattern as LibraryView: converts all songs in playlist to `SongRef`, sets queue with startIndex at tapped song, navigates to `/player`

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] StreamProvider values used as `double` instead of `AsyncValue<double>`**
- **Found during:** Task 3 verification (flutter analyze)
- **Issue:** `playbackPositionProvider` and `playbackDurationProvider` return `AsyncValue<double>`, not `double`. Slider and time labels used `position` directly which doesn't have `.clamp()`, `.round()`, or `>` methods on `AsyncValue`.
- **Fix:** Unwrapped with `.asData?.value ?? 0.0` for position/duration and `.asData?.value ?? false` for isPlaying. Renamed to `positionVal`/`durationVal`.
- **Files modified:** `player_view.dart`

**2. [Rule 1 - Bug] `RepeatMode` name clash between `flutter/material.dart` and `audio_service.dart`**
- **Found during:** Task 3 verification (flutter analyze)
- **Issue:** Both `material.dart` (from `RepeatingAnimationBuilder`) and `audio_service.dart` export a `RepeatMode` type, causing 6 ambiguous reference errors.
- **Fix:** Added `hide RepeatMode` to `package:flutter/material.dart` import.
- **Files modified:** `player_view.dart`

**3. [Rule 1 - Bug] `IconButton` `size` parameter should be `iconSize`**
- **Found during:** Task 3 verification (flutter analyze)
- **Issue:** `IconButton` has `iconSize`, not `size` (that's for the Icon widget itself).
- **Fix:** Changed `size: 28` → `iconSize: 28` on shuffle and repeat buttons.
- **Files modified:** `player_view.dart`

**4. [Rule 2 - Code Quality] Unused `go_router` import in PlayerView**
- **Found during:** Task 3 verification
- **Issue:** Imported but never used (PlayerView is navigated TO, doesn't need to navigate itself).
- **Fix:** Removed unused import.
- **Files modified:** `player_view.dart`

---

## Threat Model Compliance

| Threat | Disposition | Implementation |
|--------|-------------|----------------|
| T-02-08 (DoS: just_audio.setFilePath) | Mitigate | AudioService._loadCurrent wraps in try-catch (pre-existing) |
| T-02-09 (DoS: File deleted between scan and play) | Mitigate | AudioService._loadCurrent catches exceptions (pre-existing) |
| T-02-10 (Info Disclosure: currentSong state) | Accept | Song metadata only — single-user offline app |
| T-02-11 (DoS: Rapid play/pause toggling) | Accept | just_audio handles rapid state changes internally |

---

## Commits

| Hash | Type | Description |
|------|------|-------------|
| `196ded9` | feat | Create audio_providers.dart with reactive playback state |
| `2fce31b` | feat | Wire mini-player bar and library song tap to AudioService |
| `754c3d1` | feat | Wire PlayerView with full transport controls and playlist song tap |

---

## Files Created/Modified

### Created (1)
- `lib/providers/audio_providers.dart` (100 lines)

### Modified (4)
- `lib/app.dart` (old: 306 lines, new: 320 lines)
- `lib/features/player/views/player_view.dart` (old: 123 lines, new: 214 lines)
- `lib/features/library/views/library_view.dart` (added imports + playback wiring)
- `lib/features/playlists/views/playlist_detail_view.dart` (added imports + playback wiring)

---

## Non-Goal Items (Deferred)

- **Queue view** in PlayerView AppBar → Phase 3
- **Real cover art** rendering in mini-player and SongTile → Phase 3
- **Add songs to playlist** from PlayerView → Phase 3
- **flutter test** — blocked by pre-existing infrastructure issue (space in path breaks `objective_c` native build hook)

---

## Known Stubs

- **player_view.dart:** Queue button (`Icons.queue_music`) has `onPressed: () {}` — explicitly deferred to Phase 3 per plan

---

## Verification

| Check | Result |
|-------|--------|
| `flutter analyze lib/providers/audio_providers.dart` | ✅ No issues found |
| `flutter analyze lib/app.dart` | ✅ No issues found |
| `flutter analyze lib/features/player/views/player_view.dart` | ✅ No issues found |
| `flutter analyze lib/features/library/views/library_view.dart` | ✅ No issues found |
| `flutter analyze lib/features/playlists/views/playlist_detail_view.dart` | ✅ No issues found |
| `flutter analyze lib/ lib/providers/ lib/app.dart lib/features/` | ✅ No issues found |
| `flutter test` | ⚠️ Blocked by pre-existing infrastructure issue (space in path breaks `objective_c` native build hook) |

---

## Self-Check: PASSED

All created/modified files exist on disk. All 3 commits verified in git log. No unintended deletions. Flutter analyzer passes with zero warnings across all modified files and the entire lib/ directory.
