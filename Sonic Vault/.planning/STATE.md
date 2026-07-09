---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
current_phase: 02
status: unknown
last_updated: "2026-07-09T08:30:14.888Z"
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 3
  completed_plans: 0
  percent: 0
---

# SonicVault — Project State

**Updated:** 2026-07-09
**Current Phase:** 02
**Build:** ✅ Debug & Release succeed on Windows 11

---

## What's Built (FULL — 20 files)

### Core Layer

| File | Purpose | Exports |
|------|---------|---------|
| `lib/core/constants/app_constants.dart` | App-wide constants | `AppConstants` |
| `lib/core/constants/audio_constants.dart` | Audio/playback constants | `AudioConstants` (EQ presets, speed range, formats) |
| `lib/core/constants/ui_constants.dart` | UI spacing/animation constants | `UiConstants` |
| `lib/core/theme/app_theme.dart` | Dark theme with Material 3 | `AppTheme.darkTheme()` |
| `lib/core/theme/accent_colors.dart` | 6 accent color presets + Riverpod state | `AccentColor`, `AccentColors`, `accentColorProvider`, `AccentColorNotifier` |
| `lib/core/utils/file_utils.dart` | File operations | `FileUtils` (formatSize, formatDuration, scanDirectory, etc.) |
| `lib/core/utils/metadata_reader.dart` | Audio metadata extraction | `MetadataReader.extractMetadata()`, `metadataToSong()` |
| `lib/core/utils/m3u_exporter.dart` | Playlist export to M3U | `M3UExporter` |

### Database Layer

| File | Purpose | Exports |
|------|---------|---------|
| `lib/core/database/app_database.dart` | Drift DB, schema v1, in-memory test mode | `AppDatabase` |
| `lib/core/database/tables/songs.dart` | Songs table (23 columns) | `Songs` table, `Song` data class |
| `lib/core/database/tables/playlists.dart` | Playlists table (7 columns) | `Playlists` table, `Playlist` data class |
| `lib/core/database/tables/playlist_entries.dart` | Junction table playlists↔songs | `PlaylistEntries` table, `PlaylistEntry` data class |
| `lib/core/database/daos/song_dao.dart` | 17 song query methods | `SongDao` (CRUD, search, filter, batch) |
| `lib/core/database/daos/playlist_dao.dart` | 11 playlist query methods | `PlaylistDao` (CRUD, join, reorder) |

### Audio Layer

| File | Purpose | Exports |
|------|---------|---------|
| `lib/core/audio/audio_service.dart` | just_audio wrapper with queue/shuffle/repeat | `AudioService`, `SongRef`, `audioServiceProvider`, `RepeatMode` |

### App Shell

| File | Purpose | Exports |
|------|---------|---------|
| `lib/main.dart` | Entry point, dark mode, portrait lock | `main()` |
| `lib/app.dart` | GoRouter, bottom nav shell, mini-player bar | `SonicVaultApp`, `routerProvider` |

### Shared Widgets

| File | Purpose | Exports |
|------|---------|---------|
| `lib/shared/widgets/empty_state.dart` | Reusable empty state | `EmptyState` (icon, title, subtitle, action button) |
| `lib/shared/widgets/glass_container.dart` | Frosted glass effect container | `GlassContainer` |
| `lib/shared/widgets/loading_indicator.dart` | Shimmer skeleton loader | `LoadingIndicator`, `SongListSkeleton` |

---

## What's Partial (7 files — UI renders but callbacks are empty)

| File | What's Missing |
|------|---------------|
| `lib/features/library/views/library_view.dart` | Scan button, search, sort — all `(){}` |
| `lib/features/browse/views/browse_view.dart` | 4 browse card `onTap`s are `(){}` |
| `lib/features/player/views/player_view.dart` | All transport controls, queue, progress — `(){}` |
| `lib/features/playlists/views/playlists_view.dart` | Create playlist button, FAB — `(){}` |
| `lib/features/settings/views/settings_view.dart` | Volume slider `onChanged`, crossfade, shuffle toggle, repeat — `(){}` (accent picker WORKS ✅) |
| `lib/features/equalizer/views/equalizer_view.dart` | "Coming Soon" state, preset chips `onSelected` — `(){}` |
| `lib/features/lyrics/views/lyrics_view.dart` | Info button — `(){}`, shows "No Lyrics" |

---

## What's Missing (not yet built)

| Item | Phase Target |
|------|-------------|
| Riverpod providers for SongDao/PlaylistDao | Phase 2 |
| Song list UI with real data | Phase 2 |
| Library scan flow (picker → scan → insert → display) | Phase 2 |
| Browse navigation to filtered views | Phase 2 |
| Playlist create/delete/edit UI | Phase 2 |
| Player view connected to AudioService | Phase 2 |
| Mini-player connected to AudioService | Phase 2 |
| Settings volume wired to AudioService | Phase 2 |
| Equalizer with real band sliders | Phase 3 |
| Cover art extraction + display | Phase 3 |
| Lyrics view with LRC parsing | Phase 3 |
| Mobile platform support | Phase 4 |

---

## Test Suite (9 files, all green ✅)

| Test File | Lines | Coverage |
|-----------|-------|----------|
| `test/widget_test.dart` | 21 | App renders |
| `test/core/audio/audio_service_test.dart` | 266 | Queue, shuffle, repeat, play/pause/next/prev |
| `test/core/database/daos/song_dao_test.dart` | 243 | CRUD, search, filter, favorites |
| `test/core/database/daos/playlist_dao_test.dart` | 211 | CRUD, JOIN, reorder, counts |
| `test/core/utils/file_utils_test.dart` | 190 | Formatting, scanning, ID generation |
| `test/core/utils/m3u_exporter_test.dart` | 84 | M3U format, sanitization |
| `test/shared/widgets/empty_state_test.dart` | 115 | All render states, callback test |
| `test/shared/widgets/glass_container_test.dart` | 84 | Dimensions, padding, margin |
| `test/shared/widgets/loading_indicator_test.dart` | 74 | Default/custom dimensions, skeleton counts |

---

## Decisions

| ID | Decision | Status |
|----|----------|--------|
| D-01 | Drift for database (type-safe, reactive streams) | ✅ Implemented |
| D-02 | just_audio for playback | ✅ Implemented |
| D-03 | Riverpod for state management | ✅ Implemented |
| D-04 | GoRouter for navigation | ✅ Implemented |
| D-05 | Dark theme with M3 + accent colors | ✅ Implemented |
| D-06 | FileUtils.scanDirectory in main isolate (not isolated yet) | ⚠️ To optimize in Phase 4 |
| D-07 | MetadataReader extracts all fields for Song model | ✅ Implemented |
| D-08 | AudioService with testing mode (no real player) | ✅ Implemented |
| D-09 | SongRef separate from drift Song data class | ✅ Implemented |
| D-10 | Database stored in app documents/sonicvault/ | ✅ Implemented |

---

## Known Issues

- No `providers/` directory yet — DAOs and AudioService have individual Riverpod providers but no dedicated provider files
- Library scan runs on main isolate (Phase 4 target: move to isolate)
- No async/error handling for scan in UI yet
- Player callbacks completely disconnected (highest priority)
