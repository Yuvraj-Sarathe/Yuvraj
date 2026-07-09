# Plan 02-04 Summary: Reactive Playback Providers

## Objective
Fix CR-01: Convert non-reactive `Provider<T>` playback state providers to reactive `StreamProvider<T>` so the entire playback UI updates when playback state changes.

## What Was Built

### AudioService stream infrastructure (`lib/core/audio/audio_service.dart`)
- Moved `PlayerBarState` class from `audio_providers.dart` to `audio_service.dart` to break circular dependency
- Added `_stateController` (broadcast `StreamController`) as reactive state signal mechanism
- Added 4 async* stream getters: `currentSongStream`, `shuffleStream`, `repeatModeStream`, `playerBarStateStream`
- Added `_buildPlayerBarState()` method and `_emitState()` helper
- `_emitState()` called at end of all state-changing methods (`setQueue`, `playSong`, `playFromIndex`, `togglePlayPause`, `next`, `previous`, `setShuffle`, `setRepeatMode`, `cycleRepeatMode`, `stop`)
- `_stateController.close()` added to `dispose()`
- **WR-02 fix**: Empty catch block now logs via `debugPrint`

### Reactive providers (`lib/providers/audio_providers.dart`)
- `PlayerBarState` class removed (moved to `audio_service.dart`)
- `currentSongProvider`: `Provider<T>` → `StreamProvider<T>` via `currentSongStream`
- `isShuffledProvider`: `Provider<T>` → `StreamProvider<T>` via `shuffleStream`
- `repeatModeProvider`: `Provider<T>` → `StreamProvider<T>` via `repeatModeStream`
- `playerBarStateProvider`: `Provider<T>` → `StreamProvider<T>` via `playerBarStateStream`

### Consumer updates
- **PlayerView** (`lib/features/player/views/player_view.dart`): All 4 providers unwrapped with `.asData?.value`; `File.existsSync()` removed from `_AlbumArt` (WR-03 fix)
- **Mini-player bar** (`lib/app.dart`): `state` unwrapped with `.asData?.value`, null-safe access on all properties

### Verification
- `flutter analyze lib/` — No issues found
- `flutter test` (109 tests) — All passed (from junction path)
