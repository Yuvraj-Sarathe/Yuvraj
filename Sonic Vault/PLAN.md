# SonicVault — Phase 1: MVP Launch Plan

---

## 1. Overview

Phase 1 delivers a fully functional offline music player for Windows desktop. Users will be able to import audio files from their local file system (MP3, FLAC, WAV, OGG, AAC, M4A), browse their library by song/album/artist/folder, play music with full transport controls, create and shuffle playlists, assign custom cover art, edit synchronized lyrics, and adjust playback with a graphic equalizer and speed control. All data stays local — no accounts, no internet, no tracking. The architecture is deliberately cross-platform (Flutter) so that Phase 3's desktop↔Android sync can reuse this entire codebase.

---

## 2. Architecture Decisions

### 2.1 Cross-Platform Framework: **Flutter** (with Windows + Android targets)

| Criterion | Flutter | Tauri | React Native | Kotlin Multiplatform |
|-----------|---------|-------|--------------|---------------------|
| Desktop maturity | ✅ Mature (stable) | ✅ Mature | ⚠️ Experimental | ⚠️ Maturing |
| Mobile (Phase 3) | ✅ Android/iOS native | ❌ Experimental | ✅ Android/iOS | ✅ Android native |
| UI polish (glassmorphism, animations) | ✅ Excellent (Skia canvas) | ⚠️ Web DOM (heavier) | ⚠️ Bridge overhead | ⚠️ Composing UI evolving |
| Audio plugin ecosystem | ✅ just_audio, flutter_sound | ⚠️ Limited | ⚠️ Limited | ⚠️ Limited |
| Single codebase | ✅ | ✅ | ✅ | ⚠️ Shared + platform |
| Binary size | ✅ Reasonable | ✅ Tiny (OS webview) | ❌ Large (JS engine) | ✅ Native-sized |

**Decision:** Flutter. It is the only framework that combines mature Windows desktop support, a future path to Android (Phase 3), a rich audio plugin ecosystem, and the ability to deliver the glassmorphism/fluid-animation UI mandate without fighting the framework.

### 2.2 Audio Engine: **just_audio** (primary) + Platform Channels (for EQ)

- **`just_audio`** handles playback across all target formats (MP3, FLAC, WAV, OGG, AAC, M4A) using native platform decoders. It exposes gapless playback, audio session management, position/state streams, and speed control — all required for the MVP.
- **For equalizer:** `just_audio` does not expose EQ bands on desktop. The plan is to build a thin platform channel to Windows Core Audio APIs (via `IAudioLoudness` or WASAPI) for band adjustments. On Android (Phase 3), `AudioEffects` API provides EQ natively. The EQ abstraction layer hides platform differences.
- **Speed control:** `just_audio.setSpeed()` works on all platforms natively.

### 2.3 Database: **drift** (SQLite ORM)

- SQLite is the natural choice for local-first, relational music metadata.
- **drift** (formerly moor) provides type-safe queries, auto-migration, reactive streams (`watch()`), and compile-time validation — eliminating an entire class of runtime SQL errors.
- Schema covers: `songs`, `playlists`, `playlist_songs`, `cover_arts`, `lyrics`, `scan_directories`, `app_settings`.
- `sqlite3_flutter_libs` bundles SQLite for Windows.
- File hashes (SHA-256 of first 64 KB + file size) serve as duplicate detection keys.

### 2.4 State Management: **Riverpod**

- Riverpod (with `flutter_riverpod`) provides compile-safe, testable, composable providers.
- Key providers: `audioPlayerProvider`, `libraryProvider`, `queueProvider`, `playlistProvider`, `equalizerProvider`, `settingsProvider`.
- Async providers map naturally to database queries (`watch()` streams from drift).
- No `BuildContext` dependency — services can be used anywhere.
- Family providers for parameterized queries (e.g., `playlistSongsProvider(playlistId)`).

### 2.5 UI Architecture

```
lib/
├── main.dart                          # Entry point, provider scope
├── app.dart                           # MaterialApp, theme, routing
├── core/
│   ├── constants/
│   │   ├── app_constants.dart         # App name, version, format lists
│   │   ├── audio_constants.dart       # Supported extensions, sample rates
│   │   └── ui_constants.dart          # Layout breakpoints, durations
│   ├── theme/
│   │   ├── app_theme.dart             # Dark/light ThemeData, color schemes
│   │   ├── glassmorphism.dart         # Glass effect utilities
│   │   └── accent_colors.dart         # Custom accent color definitions
│   ├── database/
│   │   ├── app_database.dart          # Drift database definition
│   │   ├── app_database.g.dart        # Generated (drift)
│   │   ├── tables/
│   │   │   ├── songs_table.dart
│   │   │   ├── playlists_table.dart
│   │   │   ├── playlist_songs_table.dart
│   │   │   ├── cover_arts_table.dart
│   │   │   ├── lyrics_table.dart
│   │   │   ├── scan_directories_table.dart
│   │   │   └── app_settings_table.dart
│   │   └── daos/
│   │       ├── songs_dao.dart
│   │       ├── playlist_dao.dart
│   │       ├── cover_art_dao.dart
│   │       └── lyrics_dao.dart
│   ├── audio/
│   │   ├── audio_player_service.dart  # just_audio wrapper
│   │   ├── equalizer_service.dart     # EQ abstraction (platform channel)
│   │   └── audio_providers.dart       # Riverpod providers
│   └── utils/
│       ├── file_scanner.dart          # Recursive scan + metadata extraction
│       ├── duplicate_detector.dart    # Hash-based dedup
│       ├── shuffle_engine.dart        # Smart/weighted shuffle algorithms
│       ├── lrc_parser.dart            # LRC format parse/serialize
│       └── image_utils.dart           # Crop/resize utilities
├── features/
│   ├── library/
│   │   └── views/
│   │       ├── song_list_view.dart
│   │       ├── search_bar.dart
│   │       └── song_list_tile.dart
│   ├── browse/
│   │   └── views/
│   │       ├── album_browser.dart
│   │       ├── artist_browser.dart
│   │       └── folder_browser.dart
│   ├── player/
│   │   └── views/
│   │       ├── now_playing_screen.dart
│   │       ├── mini_player_bar.dart
│   │       ├── seek_bar.dart
│   │       └── queue_view.dart
│   ├── playlists/
│   │   └── views/
│   │       ├── playlist_list_view.dart
│   │       ├── playlist_detail_view.dart
│   │       └── playlist_dialogs.dart
│   ├── cover_art/
│   │   └── views/
│   │       ├── cover_art_editor.dart
│   │       ├── image_crop_tool.dart
│   │       └── template_gallery.dart
│   ├── lyrics/
│   │   └── views/
│   │       ├── lyric_editor.dart
│   │       ├── lyric_display.dart
│   │       └── lrc_import_dialog.dart
│   └── equalizer/
│       └── views/
│           ├── equalizer_panel.dart
│           ├── preset_selector.dart
│           └── speed_control.dart
└── shared/
    └── widgets/
        ├── glass_container.dart       # Reusable glassmorphism widget
        ├── cover_art_widget.dart      # Cover image with fallback
        ├── empty_state.dart
        ├── loading_indicator.dart
        └── context_menu.dart
```

### 2.6 Navigation / Route Design

Using `go_router` with a `StatefulShellRoute` for bottom navigation:

| Route | Path | View |
|-------|------|------|
| Library | `/` | Song list (default) |
| Albums | `/albums` | Album grid |
| Artists | `/artists` | Artist list |
| Folders | `/folders` | Folder tree |
| Playlists | `/playlists` | Playlist list |
| Playlist detail | `/playlists/:id` | Playlist contents |
| Now Playing | `/player` | Full-screen player |
| Queue | `/player/queue` | Queue list |
| Equalizer | `/equalizer` | EQ panel |
| Lyrics | `/lyrics?songId=:id` | Lyric editor |
| Cover Art | `/cover?songId=:id` | Cover art editor |

The mini-player bar overlays at the bottom of all browse routes when a song is loaded. Tapping the mini-player pushes `/player`. The route system uses page-based transitions for smooth animations.

### 2.7 Theme System

- **Default:** Dark mode with glassmorphism (frosted glass effect via `BackdropFilter` blur).
- **Accent colors:** Cyan (default), Purple, Pink, Amber, Emerald — stored in `SharedPreferences`.
- **Glass effect:** `ImageFilter.blur(sigmaX: 20, sigmaY: 20)` layered over gradient backgrounds with `ClipRRect` and subtle border.
- **Typography:** Spotify-esque hierarchy — bold track titles, medium-weight artist/album, small secondary labels.
- **Animation:** 300ms ease-in-out curves for page transitions, 150ms for micro-interactions (buttons, toggles).

---

## 3. Task List — Phase 1: MVP

Tasks are listed in suggested implementation order (respecting dependencies). Each task is size S or M (1–5 files).

---

### Task 1: Project Scaffolding & App Shell

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | None |
| **Files Touched** | `pubspec.yaml`, `lib/main.dart`, `lib/app.dart`, `lib/core/theme/app_theme.dart`, `lib/core/constants/*`, project config files |

**Description:** Initialize the Flutter project, add all required dependencies, set up the folder structure, create the app entry point with dark-theme Material shell, and verify the build pipeline works.

**Dependencies to add in `pubspec.yaml`:**

```yaml
dependencies:
  flutter:
    sdk: flutter
  # State Management
  flutter_riverpod: ^2.5.0
  riverpod_annotation: ^2.3.0
  # Database
  drift: ^2.16.0
  sqlite3_flutter_libs: ^0.5.0
  path_provider: ^2.1.0
  # Audio
  just_audio: ^0.9.36
  # Audio Metadata
  flutter_media_metadata: ^1.0.0
  # File System
  file_picker: ^6.1.0
  permission_handler: ^11.3.0
  # UI
  google_fonts: ^6.2.0
  flutter_animate: ^4.5.0
  # Image
  image_picker: ^1.0.0
  image_cropper: ^5.0.0
  # Utilities
  uuid: ^4.3.0
  crypto: ^3.0.0
  intl: ^0.19.0
  shared_preferences: ^2.2.0
  # Navigation
  go_router: ^14.0.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  drift_dev: ^2.16.0
  build_runner: ^2.4.0
  riverpod_generator: ^2.4.0
  mockito: ^5.4.0
  flutter_lints: ^4.0.0
```

**Acceptance Criteria:**
- [ ] `flutter create` succeeds with Windows target
- [ ] `flutter pub get` resolves without conflicts
- [ ] `flutter analyze` passes with zero errors
- [ ] `flutter build windows --debug` succeeds
- [ ] App launches and displays a dark-themed window titled "SonicVault"
- [ ] Folder structure matches the architecture in Section 2.5

**Verification:**
```powershell
cd "C:\Users\yuvra\OneDrive\Desktop\Yuvraj\Sonic Vault"
flutter create --org com.sonicvault --platforms windows .
flutter pub get
flutter analyze
flutter build windows --debug
# Manual: Launch the .exe from build\windows\runner\Debug and verify the window appears
```

---

### Task 2: Database Schema & Data Layer

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 1 |
| **Files Touched** | `lib/core/database/app_database.dart`, `lib/core/database/tables/*.dart`, `lib/core/database/daos/*.dart`, `lib/core/database/app_database.g.dart` (generated) |

**Description:** Define all drift database tables and DAOs. Create schema migrations, database initialization service, and provider wiring.

**Tables:**

- **`songs`**: `id` (Int, auto-increment PK), `path` (Text, unique), `title` (Text), `artist` (Text), `album` (Text), `album_artist` (Text), `track_number` (Int?), `disc_number` (Int?), `year` (Int?), `genre` (Text?), `duration_ms` (Int), `file_size` (Int), `file_format` (Text), `bitrate` (Int?), `sample_rate` (Int?), `file_hash` (Text, indexed), `date_added` (Int, epoch ms), `date_modified` (Int, epoch ms), `last_played` (Int?, epoch ms), `play_count` (Int, default 0), `is_favorite` (Bool, default false), `rating` (Int?, 1-5)

- **`playlists`**: `id` (Int, auto-increment PK), `name` (Text), `description` (Text?), `creation_date` (Int, epoch ms), `modification_date` (Int, epoch ms), `sort_order` (Int)

- **`playlist_songs`**: `id` (Int, auto-increment PK), `playlist_id` (Int, FK→playlists, onDelete cascade), `song_id` (Int, FK→songs, onDelete cascade), `position` (Int), `date_added` (Int, epoch ms); Unique constraint on (`playlist_id`, `song_id`)

- **`cover_arts`**: `id` (Int, auto-increment PK), `song_id` (Int?, FK→songs), `album` (Text?), `artist` (Text?), `image_path` (Text), `is_custom` (Bool, default false), `source` (Text, e.g. "embedded", "user_picked", "template"), `date_added` (Int, epoch ms)

- **`lyrics`**: `id` (Int, auto-increment PK), `song_id` (Int, FK→songs, unique), `lrc_content` (Text), `is_synced` (Bool, default false), `duration_ms` (Int?), `offset_ms` (Int, default 0), `date_added` (Int, epoch ms), `date_modified` (Int, epoch ms)

- **`scan_directories`**: `id` (Int, auto-increment PK), `path` (Text, unique), `recursive` (Bool, default true), `last_scanned` (Int?, epoch ms)

- **`app_settings`**: `key` (Text, PK), `value` (Text)

**DAOs:**
- `SongsDao`: insert, bulkInsert, getAll, getById, getByHash, search(query), getByAlbum, getByArtist, getByGenre, updatePlayCount, setFavorite, delete
- `PlaylistDao`: create, rename, delete, getAll, getById, addSong, removeSong, reorderSong, getSongs(playlistId)
- `CoverArtDao`: assignForSong, assignForAlbum, getBySongId, getAllTemplates, delete
- `LyricsDao`: upsert, getBySongId, deleteBySongId

**Acceptance Criteria:**
- [ ] `build_runner` succeeds without errors (`dart run build_runner build`)
- [ ] `app_database.g.dart` is generated with all tables and DAOs
- [ ] Database file is created at the correct path on first access
- [ ] Insert a song row, read it back, update it, delete it — all succeed
- [ ] Schema versioning is set up for future migrations

**Verification:**
```bash
dart run build_runner build --delete-conflicting-outputs
dart run test test/core/database/ -- (when tests exist)
# Manual: Write a quick integration test in main.dart that opens DB, creates a song, queries it, prints result, then removes test code
```

---

### Task 3: File Scanner Service

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 2 |
| **Files Touched** | `lib/core/utils/file_scanner.dart`, `lib/core/utils/duplicate_detector.dart`, `lib/core/constants/audio_constants.dart`, `lib/core/audio/audio_providers.dart` (scanner provider) |

**Description:** Implement recursive directory scanning, audio metadata extraction (tags), file hashing for dedup, and database insertion. Include progress reporting for UI feedback.

**Key Design Decisions:**
- Supported extensions: `.mp3`, `.flac`, `.wav`, `.ogg`, `.aac`, `.m4a` (also `.opus` as bonus)
- Metadata extraction: Use `flutter_media_metadata` to read ID3v2 (MP3), Vorbis comments (FLAC/OGG), and native tags (WAV/AAC/M4A)
- Duplicate detection: SHA-256 hash of first 64 KB + file size → `file_hash` column. Songs with matching hash are skipped on subsequent scans.
- Scan progress: Stream `ScanProgress(currentFile, filesFound, filesProcessed)` to UI layer via Riverpod `StreamProvider`
- File system change handling: Simple "rescan" button in MVP; no file watcher (saved for Phase 2)

**Behavior:**
1. User selects directories via `file_picker` (or manually adds paths to settings)
2. Scanner walks directories recursively
3. For each audio file: compute hash → check DB dedup → extract metadata → insert/update song row
4. Embedded cover art is extracted and saved to app data directory, reference stored in `cover_arts` table
5. Progress emitted via stream
6. On completion, `libraryProvider` invalidates, triggering UI rebuild

**Acceptance Criteria:**
- [ ] Scanner detects all supported audio files in a test directory
- [ ] Metadata (title, artist, album, duration) is correctly extracted and stored
- [ ] Duplicate files (same content, different names/paths) are detected and skip re-insertion
- [ ] Files without metadata get "Unknown Title" / "Unknown Artist" defaults
- [ ] Embedded cover art is extracted and stored as a file
- [ ] Unsupported file types (.txt, .exe, .zip) are ignored
- [ ] Scanner reports progress (files processed / total found)
- [ ] Corrupted audio files are logged but don't crash the scanner

**Verification:**
```bash
# Manual: Place 10 mixed-format audio files + 3 non-audio files into a test folder
# Launch the app, point the scanner at the test folder
# Verify: 10 songs appear in the database, 3 non-audio files ignored
# Run a second scan: verify 0 new inserts due to dedup
# Check the database directly:
sqlite3.exe path/to/app_data/sonic_vault.db "SELECT COUNT(*) FROM songs;"
```

---

### Task 4: Audio Playback Engine

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 1 (scaffold), Task 2 (database for song lookups) |
| **Files Touched** | `lib/core/audio/audio_player_service.dart`, `lib/core/audio/audio_providers.dart` |

**Description:** Wrap `just_audio` in a service class with a Riverpod provider. Implement play/pause/stop/seek, next/previous track, audio source loading from file path, volume control, and state/position streams.

**AudioPlayerService API:**

```dart
class AudioPlayerService {
  // --- Playback Control ---
  Future<void> loadSong(Song song);          // Load a song by path
  Future<void> play();
  Future<void> pause();
  Future<void> playPause();                  // Toggle
  Future<void> stop();
  Future<void> seek(Duration position);
  Future<void> seekForward(Duration amount); // e.g., 10 seconds
  Future<void> seekBackward(Duration amount);

  // --- Navigation ---
  Future<void> next();
  Future<void> previous();

  // --- Properties ---
  AudioPlayerState get state;                // idle, loading, playing, paused, completed
  Stream<AudioPlayerState> get stateStream;
  Duration get position;
  Stream<Duration> get positionStream;
  Duration get duration;
  Stream<Duration> get durationStream;
  double get volume;                         // 0.0 - 1.0
  set volume(double v);

  // --- Queue Integration ---
  Future<void> setQueue(List<Song> songs, {int startIndex = 0});
  List<Song> get queue;

  // --- Disposal ---
  Future<void> dispose();
}
```

**Riverpod Providers:**
- `audioPlayerProvider` → Singleton `AudioPlayerService`
- `playerStateProvider` → Stream of current state enum
- `playerPositionProvider` → Stream of current position
- `currentSongProvider` → StateNotifier<Song?>
- `isPlayingProvider` → Derived bool from state

**Acceptance Criteria:**
- [ ] Load a song from file path → player enters `ready` state, duration is correct
- [ ] `play()` starts playback, `pause()` pauses, `playPause()` toggles
- [ ] `seek(Duration)` moves position within ±0.5s accuracy
- [ ] Position stream updates at least every 250ms
- [ ] `volume` setter changes output gain (0.0 = silent, 1.0 = full)
- [ ] `stop()` resets position to 0 and state to `idle`
- [ ] Multiple sequential load + play calls work without crashes
- [ ] Corrupted file returns error state, doesn't crash player

**Verification:**
```bash
# Write a widget test or integration test that:
# 1. Creates AudioPlayerService
# 2. Loads a known audio file
# 3. Verifies state transitions: idle → loading → ready → playing
# 4. Verifies duration > 0
# 5. Plays for 1 second, seeks to 50%, verifies position is ~50%
# 6. Pauses, verifies state is paused
# Manual: Launch app, load a song, press play — audio should come through speakers
```

---

### Task 5: Song Library Browser

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 3 (scanner provides data), Task 4 (audio engine for play) |
| **Files Touched** | `lib/features/library/views/song_list_view.dart`, `lib/features/library/views/song_list_tile.dart`, `lib/features/library/views/search_bar.dart`, `lib/core/audio/audio_providers.dart` (extend) |

**Description:** Build the main library view — a sortable, searchable list of all imported songs. Tapping a song plays it. Integrate scan trigger. Show loading, empty, and error states.

**View Layout:**
- AppBar with: app title "SonicVault", search icon (toggles search bar), settings gear
- Search bar: animated expand/collapse, debounced (300ms), filters by title/artist/album
- Body: `ListView.builder` with sticky headers for "Songs" section
- Each row: cover thumbnail (small), title (bold), artist + album (subtitle), duration (trailing)
- Sort options: Title A-Z, Artist A-Z, Album A-Z, Recently Added, Most Played (dropdown in AppBar)
- Tap row → play that song (load into audio engine + start playback)
- Right-click / long-press → context menu: Play Next, Add to Queue, Add to Playlist, Edit Info, View Album, View Artist
- Pull-to-refresh → trigger rescan
- FAB: "Add Folder" to select and scan a directory

**State Handling:**
- **Loading:** Skeleton shimmer placeholders (3-5 rows) while DB query returns
- **Empty:** Large icon + "No songs found" + "Add Music Folder" button (prominent CTA)
- **Error:** Retry banner if scan fails (permission denied, disk error)

**Acceptance Criteria:**
- [ ] All scanned songs appear in the list with correct metadata
- [ ] Search filters in real-time with 300ms debounce
- [ ] Tapping a song starts playback (loads into audio engine, plays)
- [ ] Currently playing song has visual indicator (accent-colored bar/icon)
- [ ] Sort options reorder the list correctly
- [ ] Pull-to-refresh triggers a full rescan
- [ ] "Add Folder" opens file picker, starts scan, list populates after scan
- [ ] Empty state shows when library has no songs
- [ ] Scroll performance is smooth with 1000+ songs (using `ListView.builder`)

**Verification:**
```bash
# Manual: Launch app
# 1. Verify empty state is shown (no songs yet)
# 2. Tap "Add Music Folder", select a folder with audio files
# 3. Verify songs appear in list after scan
# 4. Type in search bar, verify filtering works
# 5. Tap a song, verify it starts playing (audio + visual indicator)
# 6. Change sort order, verify list reorders
# Manual: Add 500+ test files, verify scroll is smooth (no jank)
```

---

### Task 6: Now Playing Screen & Mini-Player

| Field | Value |
|-------|-------|
| **Size** | L (split into 6a and 6b if context is tight) |
| **Dependencies** | Task 4 (audio engine), Task 5 (library for selecting songs) |
| **Files Touched** | `lib/features/player/views/now_playing_screen.dart`, `lib/features/player/views/mini_player_bar.dart`, `lib/features/player/views/seek_bar.dart`, `lib/shared/widgets/cover_art_widget.dart`, `lib/core/theme/glassmorphism.dart` |

**Description:** Build the full-screen Now Playing view and the persistent mini-player bar. This is the marquee UI of the app — it must feel premium with smooth animations and glassmorphism aesthetics.

**Mini-Player Bar** (visible at screen bottom when not in full player):
```
┌──────────────────────────────────────────────────────┐
│ [cover 48x48] Song Title — Artist     ⏪ ⏸/▶ ⏩ [queue]│
└──────────────────────────────────────────────────────┘
```
- Shows current song info + small cover thumbnail
- Play/pause toggle, next/prev buttons
- Tapping the bar navigates to full Now Playing screen
- Animated slide-in when a song is loaded, slide-out when queue empties
- Subtle glassmorphism background

**Full-Screen Now Playing:**
```
┌──────────────────────────────────────────────────────┐
│ ▼ Now Playing                              [⋮ menu] │
│                                                      │
│              ┌────────────────┐                      │
│              │                │                      │
│              │   LARGE COVER  │   (glass container)  │
│              │     ART        │                      │
│              │                │                      │
│              └────────────────┘                      │
│                                                      │
│               Song Title (bold, 22sp)                │
│               Artist Name (medium, 16sp)             │
│                                                      │
│  ◀───────━────────▶                                  │
│  1:23                          3:45                  │
│                                                      │
│  [shuffle]  ⏪  ⏸/▶  ⏩  [repeat]                    │
│                                                      │
│  ──━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━────      │
│  [volume] ─━━━━━━━━━━━●───────────── [lyrics][EQ]    │
└──────────────────────────────────────────────────────┘
```

**Key Details:**
- Cover art: Large, rounded rectangle with subtle glow/shadow
- Seek bar: Custom slider with buffered indicator, gradient track
- Time display: `mm:ss` / `mm:ss` or `h:mm:ss` for long tracks
- Shuffle toggle: highlights when active
- Repeat toggle: cycles None → All → One (with icon indicator)
- Volume slider: horizontal, with speaker icon
- Action buttons: Lyrics (opens lyric editor), EQ (opens EQ panel), Queue (opens queue view)
- Background: Acrylic/transparent effect with blurred album art (extracted dominant colors)
- Keyboard shortcuts: Space (play/pause), Left/Right (seek 5s), Up/Down (volume), N (next), P (previous)

**Animations:**
- Page transition: Slide up from bottom (or scale+fade)
- Play/pause icon: Crossfade between play/pause icons
- Cover art: Subtle float/pulse when playing
- Seek bar: Smooth thumb tracking with haptic-like snap on release
- Mini-player: Slide in/out with 300ms easeInOut

**Acceptance Criteria:**
- [ ] Mini-player appears when a song starts playing, disappears when queue empties
- [ ] Mini-player shows correct song info and play/pause state
- [ ] Tapping mini-player navigates to full-screen player
- [ ] Full-screen player displays large cover art, song info, controls
- [ ] Play/pause toggles correctly, icon reflects state
- [ ] Next/previous changes track
- [ ] Seek bar drags to correct position, time labels update
- [ ] Shuffle and repeat toggles visually highlight and affect playback (wired to queue)
- [ ] Volume slider adjusts output
- [ ] All action buttons navigate to correct screens
- [ ] Keyboard shortcuts work

**Verification:**
```bash
# Manual: Play a song from library
# 1. Verify mini-player bar appears at bottom
# 2. Tap mini-player → full-screen opens with correct song info
# 3. Press play/pause, verify audio stops/starts and icon changes
# 4. Drag seek bar, verify position changes and time labels update
# 5. Press next/prev, verify track changes
# 6. Toggle shuffle/repeat, verify visual state changes
# 7. Adjust volume, verify output changes
# 8. Press Space bar, verify play/pause toggles
# 9. Press Left/Right arrows, verify seek changes by ~5s
```

---

### Task 7: Browse Views (Albums, Artists, Folders)

| Field | Value |
|-------|-------|
| **Size** | L (can be split: 7a Albums+Artists, 7b Folders) |
| **Dependencies** | Task 3 (data available), Task 5 (shared components), Task 6 (player integration) |
| **Files Touched** | `lib/features/browse/views/album_browser.dart`, `lib/features/browse/views/artist_browser.dart`, `lib/features/browse/views/folder_browser.dart`, `lib/app.dart` (routing updates), `lib/shared/widgets/cover_art_widget.dart` |

**Description:** Build three browse views that let users navigate their library by album (grid), artist (list), or folder (tree). Each view drills down to filtered song lists.

**Album Browser:**
- Grid layout (`SliverGrid`), 3-4 columns depending on window width
- Each cell: Album cover art (large thumbnail) + album title + year
- Empty album art: Gradient placeholder with first-letter initials
- Tap → navigate to filtered song list showing that album's tracks
- Right-click → "Play Album", "Add Album to Queue", "Edit Album Cover"

**Artist Browser:**
- List or grid layout
- Each row/cell: Artist image (or first-letter circle avatar) + artist name + song count + album count
- Tap → navigate to artist detail: list of their albums (collapsible) + "All Songs by Artist" section
- Right-click → "Play Artist (Shuffle)", "Add All to Queue"

**Folder Browser:**
- Tree view: Expandable/collapsible directories
- Folders with audio files get a music note icon indicator
- Tap a file → play it
- Tap a folder → show all audio files within (recursive flat list)
- "Rescan This Folder" context menu option

**Shared Navigation:**
- Bottom nav bar (or side rail if preferred) with tabs: Library | Albums | Artists | Folders | Playlists
- Each tab preserves scroll position when switching
- Currently playing song highlighted across all views

**Acceptance Criteria:**
- [ ] Album view shows unique albums with correct cover art and song count
- [ ] Tapping an album shows only that album's songs
- [ ] Artist view shows all unique artists with song/album counts
- [ ] Tapping an artist shows their songs/albums
- [ ] Folder view shows the same directory tree that was scanned
- [ ] Tapping a song in any browse view starts playback
- [ ] "Play Album/Artist" plays all songs from that album/artist
- [ ] Empty states for artists/albums with no data (shouldn't appear if library has songs)
- [ ] Tab switching preserves state and scroll position

**Verification:**
```bash
# Manual: Import songs with diverse album/artist metadata
# 1. Switch to Albums tab, verify grid shows album covers grouped correctly
# 2. Tap an album with 5+ songs, verify filtered list shows only those 5
# 3. Switch to Artists tab, verify artists appear with correct counts
# 4. Tap an artist, verify their songs/albums appear
# 5. Switch to Folders tab, verify tree mirrors scanned directories
# 6. Navigate folder tree, tap a file, verify it plays
# 7. Switch between tabs 3-4 times, verify scroll positions are preserved
# 8. Right-click an album → "Play Album", verify all album songs play in sequence
```

---

### Task 8: Playlist CRUD

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 2 (playlist tables), Task 5 (library for adding songs) |
| **Files Touched** | `lib/features/playlists/views/playlist_list_view.dart`, `lib/features/playlists/views/playlist_detail_view.dart`, `lib/features/playlists/views/playlist_dialogs.dart`, `lib/core/database/daos/playlist_dao.dart`, `lib/core/database/audio_providers.dart` (playlist providers) |

**Description:** Implement full playlist CRUD — create, view, rename, delete playlists; add/remove songs; drag-and-drop reorder within a playlist.

**Playlist List View:**
- Grid of playlist cards, each showing: cover art (collage of first 4 songs' covers or gradient placeholder), playlist name, song count, last modified date
- "New Playlist" tile at top (prominent CTA)
- Long-press context menu: Rename, Delete
- Tap → navigate to playlist detail

**Playlist Detail View:**
- Header: Large playlist name, description, song count, total duration
- Edit button (pencil icon) to rename or change description
- Song list: same `SongListTile` component from Library view, but with drag handle on the left
- Drag-and-drop reorder: Long-press a row to enter drag mode, drop at new position, persist via DAO
- Swipe-to-delete (or context menu "Remove from Playlist")
- "Add Songs" button → opens a multi-select dialog of all library songs (with search)
- "Play All" and "Shuffle Play" buttons

**Create Playlist Dialog:**
- Name field (required, max 100 chars)
- Description field (optional, multiline)
- Create button → inserts into DB, navigates to new playlist

**Rename/Delete:**
- Rename: Inline text editing on the playlist name in detail view
- Delete: Confirmation dialog "Delete [name]? This cannot be undone." → cascade deletes playlist_songs

**Acceptance Criteria:**
- [ ] Create playlist with name → appears in grid immediately
- [ ] Add songs via multi-select dialog → songs appear in playlist
- [ ] Drag-and-drop reorder → new order persists after restart
- [ ] Remove song → disappears from playlist, DB updated
- [ ] Rename playlist → name updates in grid and detail view
- [ ] Delete playlist → removed from grid, all playlist_songs cascade-deleted
- [ ] "Play All" plays all songs in order; "Shuffle Play" plays shuffled
- [ ] Playlist song count and duration update correctly
- [ ] Empty playlist shows "No songs yet. Add some!" state

**Verification:**
```bash
# Manual: Go to Playlists tab
# 1. Tap "New Playlist", name it "Test Playlist", verify it appears in grid
# 2. Tap playlist → detail view shows "No songs yet"
# 3. Tap "Add Songs", select 5 songs from dialog, verify they appear
# 4. Long-press a song, drag to new position, verify order changed
# 5. Right-click a song → "Remove", verify it disappears
# 6. Tap "Play All", verify all songs play in order
# 7. Rename playlist to "Renamed Playlist", verify name change persists
# 8. Delete playlist, verify it's gone from grid
# Restart app, verify all changes persisted
```

---

### Task 9: Queue & Shuffle Engine

| Field | Value |
|-------|-------|
| **Size** | M (logic-heavy, but small file footprint) |
| **Dependencies** | Task 4 (audio engine), Task 6 (player controls), Task 8 (playlist integration) |
| **Files Touched** | `lib/core/utils/shuffle_engine.dart`, `lib/features/player/views/queue_view.dart`, `lib/core/audio/audio_providers.dart` (queue providers) |

**Description:** Implement the queue system and three shuffle modes (smart, weighted, standard). The queue manages "up next" items and integrates with the player for track advancement.

**Queue Architecture:**

```
queue_provider (StateNotifier<QueueState>)
├── originalQueue: List<Song>     # Full ordered list (album, playlist, or library)
├── shuffledOrder: List<int>       # Indices into originalQueue (computed on shuffle toggle)
├── playbackHistory: List<int>     # Played indices (for smart shuffle)
├── upNextInsertions: List<Song>   # "Play Next" items (added at runtime, inserted before current)
├── currentIndex: int              # Current position in originalQueue
├── shuffleMode: ShuffleMode       # off, smart, weighted
├── repeatMode: RepeatMode         # none, all, one
└── weights: Map<int, double>      # Song weights for weighted shuffle
```

**Shuffle Modes:**
1. **Standard Shuffle (off):** Play in original order (album tracklist, playlist order, etc.)
2. **Smart Shuffle (default when on):** Pick a random song that hasn't been played in the current session. If all songs have been played once, reset history and start fresh. No repeats until full cycle complete.
3. **Weighted Shuffle:** Songs with higher weights play more often. Default weights based on play count inverses (play least-played songs more). Users can manually increase/decrease weight via context menu.

**Repeat Modes:**
- **None:** Stop after last song
- **All:** Loop entire queue when reaching the end
- **One:** Repeat current song indefinitely

**Queue View UI:**
```
┌──────────────────────────────────────────────────────┐
│ Queue                    [Clear] [Save as Playlist]   │
│                                                      │
│ ─── Now Playing ───                                   │
│ [cover] Current Song - Artist                [♡] [×]│
│                                                      │
│ ─── Next Up (5 songs) ───                            │
│ [cover] Song 2 - Artist                     [×]      │
│ [cover] Song 3 - Artist                     [×]      │
│ [cover] Song 4 - Artist                     [×]      │
│ ...                                                  │
│                                                      │
│ ─── Previously Played ───                            │
│ [cover] Prev Song - Artist                           │
└──────────────────────────────────────────────────────┘
```
- Drag handle on each queue item for reorder
- Swipe-to-remove from queue
- "Clear" removes all up-next items
- "Save as Playlist" creates a new playlist from current queue
- "Play Next" vs "Add to End" options from context menus throughout app

**Integration with Player:**
- When a song ends: `next()` is called automatically
- If queue is empty: player stops, mini-player disappears
- `next()`/`previous()` consult `shuffledOrder` when shuffle is active

**Acceptance Criteria:**
- [ ] Adding a song via "Play Next" inserts it immediately after current track
- [ ] Adding via "Add to End" appends to queue bottom
- [ ] Smart shuffle: Play 10 songs from a 10-song playlist → each plays exactly once, then resets
- [ ] Weighted shuffle: A song with weight 10 plays ~10× more often than weight 1 over large sample
- [ ] Repeat All loops back to start; Repeat One replays current song
- [ ] Reorder queue via drag → plays in new order
- [ ] Remove from queue → skipped on next advancement
- [ ] Queue persists in memory (not DB for MVP) but we may want to persist the queue state for crash recovery
- [ ] "Save as Playlist" creates a new playlist with queue contents

**Verification:**
```bash
# Manual: Load a 10-song playlist and play
# 1. Verify: songs play in order (shuffle off)
# 2. Toggle shuffle on, verify: next song is different, not the linear next
# 3. Smart shuffle: play through all 10 songs, verify all 10 played before any repeat
# 4. Repeat One: toggle on, verify current song loops
# 5. Repeat All: toggle on, verify after last song it jumps to first
# 6. Open queue view, drag "Song 5" to position 2, verify it plays earlier
# 7. Swipe-remove a song from queue, verify it's skipped
# 8. "Play Next" from library → verify inserted after current, plays next
# 9. "Add to End" from library → verify appended to end
# 10. "Save as Playlist" → verify new playlist appears with correct songs
```

---

### Task 10: Custom Cover Art Assignment

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 5 (library display), Task 6 (cover display in player), Task 2 (cover_arts table) |
| **Files Touched** | `lib/features/cover_art/views/cover_art_editor.dart`, `lib/features/cover_art/views/image_crop_tool.dart`, `lib/features/cover_art/views/template_gallery.dart`, `lib/core/utils/image_utils.dart`, `lib/shared/widgets/cover_art_widget.dart` (update to show custom covers) |

**Description:** Allow users to assign custom cover art to songs or entire albums. Provide image picker, crop tool, and a built-in template gallery of aesthetic patterns/gradients.

**Cover Art Editor:**
- Opens from context menu "Edit Cover" on any song or album
- Shows current cover art (if any) at center
- Three source options:
  1. **Pick from File** → `image_picker` → crop tool → apply
  2. **Choose from Templates** → opens template gallery
  3. **Remove Custom Cover** → reverts to embedded art (or default placeholder)

**Image Crop Tool:**
- Load image in interactive viewer
- 1:1 square crop overlay (fixed aspect ratio for album art)
- Pinch-to-zoom, drag to reposition
- Grid overlay (rule-of-thirds guide)
- Confirm crop → resize to 500×500 px (store both full-res 500px and thumbnail 128px)
- Store cropped image in app data directory: `covers/{song_id}.jpg` or `covers/album_{album_hash}.jpg`

**Template Gallery:**
- Grid of ~12 pre-designed templates:
  - Gradients: Sunset, Ocean, Neon, Midnight, Forest, Sunset
  - Patterns: Vinyl texture, Cassette tape, Sound waves, Note staff
  - Minimal: Solid colors with song-title text overlay
- Each template generates a 500×500 PNG with optional text overlay (song title + artist)
- Templates are generated in Dart/Flutter (Canvas/`CustomPainter`) — no external assets needed
- User can customize template colors before applying

**Acceptance Criteria:**
- [ ] "Edit Cover" option appears in song context menu
- [ ] Pick image from file → crop tool opens with 1:1 constraint
- [ ] Confirm crop → cover appears on song in library and now playing
- [ ] Assigning cover to album → all songs in album show the same cover (unless they have individual covers)
- [ ] Template gallery shows 8+ distinct templates
- [ ] Applying a template generates a cover that displays correctly
- [ ] "Remove Custom Cover" reverts to embedded art or gradient placeholder
- [ ] Cover images persist across app restarts
- [ ] Covers display correctly in library list, album grid, and now playing

**Verification:**
```bash
# Manual: Right-click a song → "Edit Cover"
# 1. Pick an image from file system
# 2. Crop to 1:1, confirm
# 3. Verify: cover updates in library list, album view, now playing screen
# 4. Go to template gallery, apply "Neon" gradient template
# 5. Verify: cover updates to the gradient
# 6. Restart app, verify custom cover persists
# 7. "Remove Custom Cover" → verify it reverts to default
```

---

### Task 11: Lyric Editor with LRC Sync

| Field | Value |
|-------|-------|
| **Size** | M |
| **Dependencies** | Task 4 (audio engine for tap-to-sync), Task 6 (display during playback), Task 2 (lyrics table) |
| **Files Touched** | `lib/features/lyrics/views/lyric_editor.dart`, `lib/features/lyrics/views/lyric_display.dart`, `lib/features/lyrics/views/lrc_import_dialog.dart`, `lib/core/utils/lrc_parser.dart`, `lib/features/player/views/now_playing_screen.dart` (add lyrics panel) |

**Description:** Build a full lyric editor with line-by-line text editing, timestamp syncing, tap-to-sync mode, LRC import/export, and live synchronized display during playback.

**LRC Format Primer:**
```
[mm:ss.xx]First line of lyrics
[mm:ss.xx][mm:ss.yy]Second line (multi-timestamp)
[mm:ss.xx]Third line of lyrics
```

**Lyric Editor Layout:**
```
┌──────────────────────────────────────────────────────┐
│ ← Back                        Save [Ctrl+S] Export   │
│                                                      │
│ ┌───────────────┐  ┌─────────────────────────────┐  │
│ │    COVER ART   │  │ [00:12.50] First line       │  │
│ │                │  │ [00:16.20] Second line      │  │
│ │  (small)       │  │ [00:20.80] Third line       │  │
│ │                │  │ [00:24.10] Fourth line      │  │
│ │ Song Title     │  │ [00:28.50] Fifth line       │  │
│ │ Artist Name    │  │                             │  │
│ ├────────────────┤  │ ─────────────────────────── │  │
│ │ ▶ 1:23 / 3:45  │  │ ✓ Tap-to-Sync mode [toggle] │  │
│ │ ───━────────── │  │ [+ Add line] [Import .lrc]  │  │
│ └───────────────┘  └─────────────────────────────┘  │
│                                                      │
│ ─── Preview ─── (shows during playback)              │
│ First line                                           │
│ Second line                                           │
│ ▶ Third line ◀  ← (currently playing line, accent)  │
│ Fourth line                                          │
└──────────────────────────────────────────────────────┘
```

**Features:**
1. **Line Editor:** Text field for each line. Add/remove lines. Edit existing lines. Each line has a timestamp field on the left (editable).
2. **Tap-to-Sync Mode:** Toggle on → play the song → tap any line when you hear that lyric → the timestamp is recorded automatically. Tap again to refine.
   - Visual feedback: timestamp flashes when set
   - Progress bar shows current position relative to line timestamps
3. **Manual Sync:** Type timestamps directly in `[mm:ss.xx]` format. Validator highlights invalid formats.
4. **Import LRC:** File picker for `.lrc` files → parse → populate editor → save to DB.
5. **Export LRC:** Save current lyrics as `.lrc` file via file save dialog.
6. **Live Preview (during playback):** Lines scroll automatically. Current line is highlighted and centered. Past lines dim. Future lines normal.
7. **Auto-Save:** Draft auto-saved every 60 seconds. Explicit Save button with Ctrl+S shortcut.
8. **Sync Offset:** Adjust global offset (+/- ms slider) if lyrics are slightly ahead/behind.

**Database Integration:**
- `LyricsDao.upsert()` saves/updates for a song
- `lyricsProvider(songId)` watches the lyrics row
- During playback: combined stream of `positionStream` + lyrics data drives the auto-scroll display

**Acceptance Criteria:**
- [ ] Open lyrics editor for a song → empty editor with "No lyrics yet. Type or import."
- [ ] Type 5 lines, add timestamps → save → re-open → lines persist
- [ ] Tap-to-Sync: play song, tap 3 lines → timestamps are recorded at correct positions (±0.5s)
- [ ] Import a valid .lrc file → all lines and timestamps load correctly
- [ ] Import an invalid .lrc file → shows error message, no data loss
- [ ] Export → .lrc file saved with correct format
- [ ] Live preview: during playback, current line highlights and auto-scrolls
- [ ] Offset slider shifts all timestamps by ±N ms
- [ ] Unsaved changes indicator (dot on Save button)
- [ ] Lyrics panel accessible from Now Playing screen

**Verification:**
```bash
# Manual: Go to Now Playing → tap Lyrics button
# 1. Verify editor shows empty state
# 2. Type 3 lines of lyrics, type timestamps manually (e.g., [00:10.00], [00:20.00], [00:30.00])
# 3. Save → close → reopen → verify lines preserved
# 4. Enable tap-to-sync, play song, tap 2 lines → verify timestamps recorded
# 5. Import a known-good .lrc file → verify content matches
# 6. Export → open exported file in Notepad → verify [mm:ss.xx] format correct
# 7. Play song with synced lyrics → verify line highlights at correct times
# 8. Adjust offset by +500ms → verify all lines shift forward by 0.5s
```

---

### Task 12: Equalizer & Speed Control

| Field | Value |
|-------|-------|
| **Size** | L (EQ + speed could be split: 12a EQ, 12b Speed) |
| **Dependencies** | Task 4 (audio engine), Task 6 (integration into player) |
| **Files Touched** | `lib/core/audio/equalizer_service.dart`, `lib/features/equalizer/views/equalizer_panel.dart`, `lib/features/equalizer/views/preset_selector.dart`, `lib/features/equalizer/views/speed_control.dart`, `lib/features/player/views/now_playing_screen.dart` (add EQ button) |

**Description:** Implement a 10-band graphic equalizer with built-in presets and custom band adjustment. Add playback speed control (0.5x–2.0x).

**Equalizer Architecture:**

```
EqualizerService (abstract interface)
├── setBand(int bandIndex, double gainDb)  // bandIndex 0-9, gainDb -12 to +12
├── setPreset(String presetName)
├── resetToFlat()
├── currentPreset: String
├── bands: List<double>  (10 gain values in dB)
└── isActive: bool

WindowsEqualizerService implements EqualizerService
  // Platform channel → Windows Core Audio API
  // Maps bands to frequencies: 31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000 Hz

FallbackEqualizerService implements EqualizerService
  // Software EQ using Web Audio-style Biquad filters (if native EQ unavailable)
  // Uses just_audio's Equalizer if the underlying player supports it
```

**Presets (stored as Map<name, List<double>>):**

| Preset | 31 | 62 | 125 | 250 | 500 | 1k | 2k | 4k | 8k | 16k |
|--------|----|----|-----|-----|-----|----|----|----|----|-----|
| Flat | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Bass Boost | +6 | +6 | +4 | +2 | 0 | 0 | 0 | 0 | 0 | 0 |
| Vocal | -1 | -1 | 0 | +1 | +3 | +4 | +3 | +2 | +1 | 0 |
| Rock | +4 | +3 | +1 | 0 | 0 | 0 | +1 | +3 | +4 | +4 |
| Jazz | +3 | +2 | +1 | +1 | 0 | 0 | +1 | +2 | +3 | +3 |
| Classical | +4 | +3 | +2 | +1 | 0 | 0 | +1 | +2 | +3 | +4 |
| Pop | -1 | -1 | 0 | +2 | +4 | +4 | +3 | +1 | -1 | -1 |
| Custom | User-defined | | | | | | | | | |

**EQ Panel UI:**
```
┌───────────────────────────────────────────────────────┐
│ Equalizer                          [Reset] [On/Off]    │
│                                                       │
│  Preset: ● Flat ○ Bass Boost ○ Vocal ○ Rock ○ Custom  │
│                                                       │
│  +12 ┬────┬────┬────┬────┬────┬────┬────┬────┬────┬────│
│      │    │    │    │    │    │    │    │    │    │    │
│    0 ┼────┼────┼────┼────┼────┼────┼────┼────┼────┼────│
│      │    │    │    │    │    │    │    │    │    │    │
│  -12 ┴────┴────┴────┴────┴────┴────┴────┴────┴────┴────│
│       31   62  125  250  500   1k   2k   4k   8k  16k  │
│                                                       │
│  ─── Speed ───                                        │
│  ○ 0.5x ○ 0.75x ● 1.0x ○ 1.25x ○ 1.5x ○ 2.0x        │
│  ──●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━⊙━━━━━━━━━━━━      │
│  0.5x                                     2.0x        │
└───────────────────────────────────────────────────────┘
```

**Band Slider Interaction:**
- Each band: vertical slider, range -12dB to +12dB, step 0.5dB
- Moving any band switches preset to "Custom" automatically
- Toggle EQ on/off to compare modified vs flat
- "Reset" returns all bands to 0dB

**Speed Control:**
- Pre-set buttons: 0.5x, 0.75x, 1.0x, 1.25x, 1.5x, 2.0x
- Continuous slider: 0.5x to 2.0x (step 0.05x)
- Display current speed as "1.0x" badge
- Speed change drops pitch (or maintains pitch with time-stretching if available)
- Speed persists across songs within session

**Acceptance Criteria:**
- [ ] EQ panel opens from Now Playing screen
- [ ] All 10 bands adjust with sliders in range -12dB to +12dB
- [ ] Each preset changes audio output audibly (Bass Boost = more bass, Vocal = mid boost)
- [ ] Selecting a preset sets all bands to preset values
- [ ] Moving any slider switches to "Custom" preset
- [ ] EQ On/Off toggle toggles between custom and flat
- [ ] Reset returns all bands to 0dB
- [ ] Speed preset buttons change playback speed correctly
- [ ] Speed slider adjusts smoothly, displays correct rate
- [ ] Speed and EQ settings persist during the session
- [ ] No audio artifacts (clicks, pops) when adjusting EQ or speed mid-playback

**Verification:**
```bash
# Manual: Play a song with prominent bass
# 1. Open EQ panel, select "Bass Boost" → verify bass is audibly stronger
# 2. Select "Vocal" → verify mids are boosted, bass reduced
# 3. Move the 4kHz slider to -12dB → verify preset auto-switches to "Custom"
# 4. Toggle EQ Off → verify sound returns to flat
# 5. Toggle EQ On → verify custom settings return
# 6. Press "Reset" → verify all sliders snap to 0dB, preset shows "Flat"
# 7. Change speed to 0.5x → verify playback is slower and lower-pitched
# 8. Change speed to 2.0x → verify playback is faster and higher-pitched
# 9. Set to 1.0x → verify normal speed
# Manual: No crackling/popping artifacts during slider adjustments
```

---

## 4. Checkpoints

Checkpoints occur after 2–3 tasks to verify integrated functionality before proceeding.

### Checkpoint 1 (After Tasks 1 & 2) — Foundation Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] `flutter analyze` passes with zero errors
- [ ] `flutter build windows --debug` produces a working executable
- [ ] App launches and displays dark-themed window titled "SonicVault"
- [ ] Database file created at correct path
- [ ] Insert a song via DAO, verify it persists across app restart
- [ ] All drift migrations run without error
- **Resume criteria:** All checkboxes above pass. If `flutter analyze` shows errors, fix them before continuing.

---

### Checkpoint 2 (After Tasks 3 & 4) — Core Services Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] Scanner detects all audio files in a test folder with correct metadata
- [ ] Duplicate files are correctly detected and skipped
- [ ] Embedded cover art is extracted and stored
- [ ] Audio player can load and play a song from file path
- [ ] Play, pause, seek, stop all work correctly
- [ ] Volume control changes output audibly
- [ ] State stream correctly reports idle → loading → playing → paused → completed
- **Resume criteria:** All checkboxes above pass. If scanner misses files or player crashes, fix before proceeding.

---

### Checkpoint 3 (After Tasks 5 & 6) — Core UI Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] Library shows all scanned songs with correct metadata
- [ ] Search filters songs in real-time
- [ ] Tapping a song starts playback
- [ ] Mini-player bar appears when song plays
- [ ] Full-screen Now Playing shows large cover, controls, seek bar
- [ ] Play/pause, next/prev, seek all work from the UI
- [ ] Shuffle/repeat toggles function
- [ ] Volume slider in full player works
- [ ] Empty state shows when no songs are imported
- [ ] Adding a folder triggers scan and populates library
- **Resume criteria:** Full playback loop works from the UI. User can find a song, play it, control it. If visual glitches or broken controls exist, fix before proceeding.

---

### Checkpoint 4 (After Tasks 7 & 8) — Browse & Playlists Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] Album browser groups songs by album with correct art
- [ ] Artist browser lists unique artists with song counts
- [ ] Folder browser mirrors scanned directory structure
- [ ] Tapping a song in any browse view plays it (loaded into Now Playing)
- [ ] Create playlist with name → appears
- [ ] Add songs to playlist → appear in detail view
- [ ] Drag-and-drop reorder persists
- [ ] "Play All" plays all playlist songs in order
- [ ] Rename/delete playlist works correctly
- **Resume criteria:** All browse views render correctly and play songs. Playlist CRUD is fully functional.

---

### Checkpoint 5 (After Tasks 9 & 10) — Queue & Cover Art Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] Queue view shows up-next and now playing
- [ ] "Play Next" and "Add to End" work from context menus
- [ ] Smart shuffle plays all songs before repeating
- [ ] Drag-reorder in queue works
- [ ] Repeat modes cycle correctly (None → All → One)
- [ ] "Save as Playlist" from queue creates a new playlist
- [ ] Cover art editor opens from song context menu
- [ ] Pick an image, crop to 1:1, apply → cover displays everywhere
- [ ] Template gallery shows 8+ templates, applying one updates cover
- [ ] Custom covers persist across app restart
- **Resume criteria:** Queue, shuffle, and cover art systems are fully functional and integrated.

---

### Checkpoint 6 (After Tasks 11 & 12) — Full Feature Verification
```
⏸  STOP AND VERIFY BEFORE PROCEEDING
```
- [ ] Lyric editor opens from Now Playing
- [ ] Type lines, add timestamps, save → persist
- [ ] Tap-to-sync mode records timestamps during playback
- [ ] Import .lrc file → content loads correctly
- [ ] Export .lrc → file saved in correct LRC format
- [ ] Live lyric preview highlights current line during playback
- [ ] EQ panel opens, all 10 bands adjustable
- [ ] Each preset changes audio output audibly
- [ ] Speed control (0.5x–2.0x) changes playback rate correctly
- [ ] EQ On/Off toggle works
- **Resume criteria:** All Phase 1 features are implemented and working. This is the final checkpoint.

---

## 5. Risks and Mitigations

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| R1 | **Flutter SDK not installed** | High (verified absent) | Blocks Task 1 | Document installation steps in prerequisites. User must install Flutter 3.22+ and Dart 3.4+ before starting. |
| R2 | **just_audio Windows support gaps** | Medium | Blocks Tasks 4, 12 | Test `just_audio` on Windows early (Task 4). If gaps found, fall back to `dart:ffi` + Miniaudio or a platform channel to `win32`/`wasapi` libraries. |
| R3 | **Equalizer not available via just_audio on Windows** | High | Blocks Task 12 | Build a `dart:ffi` bridge to Windows Audio Session API (WASAPI) for EQ. Alternatively, implement software EQ via audio buffer processing with Biquad filters in Dart. |
| R4 | **Audio metadata extraction fails on certain file variants** | Medium | Degrades Task 3 | Wrap metadata extraction in try-catch. Default to filename-based title for unreadable tags. Log failures for debugging. Support graceful degradation. |
| R5 | **Scan performance with 10,000+ files** | Medium | Degrades Task 3 UX | Implement batched insertion (100 songs per batch). Stream progress to UI. Consider async scanning in an isolate. Add "stop scan" button. |
| R6 | **Drag-and-drop reorder complexity** | Medium | Blocks Tasks 8, 9 | Use `reorderable_list` package. Test extensively with large lists. Persist position changes immediately (not on drag end) to avoid data loss. |
| R7 | **Glassmorphism performance on lower-end Windows** | Low | Degrades UI polish | Use `BackdropFilter` judiciously. Limit blur radius. Cache blurred backgrounds. Fall back to solid semi-transparent colors if GPU rendering is slow. |
| R8 | **LRC sync drift on long songs (10+ min)** | Low | Degrades Task 11 | Include manual offset slider. Allow individual line timestamp adjustments. Store offset_ms at song level. |
| R9 | **App directory permissions on Windows** | Medium | Blocks Task 3 | Use `path_provider` for app data. Expose scan directory selection via `file_picker` (user grants access). Handle permission denied errors gracefully. |
| R10 | **Corrupted audio files crashing the player** | Medium | Crashes Task 4 | Wrap `loadSong()` in try-catch. On load error, auto-skip to next song. Log error path for user to identify problem files. |

---

## 6. Open Questions (Requiring Human Input)

These decisions need the user's input before implementation begins:

### Q1: Target Windows Version
**What minimum Windows version should SonicVault target?**
- Options: Windows 10 (1607+) / Windows 11 / Windows 10 + 11
- **Impact:** Determines whether we can use newer WinRT APIs or need Win32 fallbacks
- **Recommendation:** Windows 10 22H2+ (vast majority of users)

### Q2: Scan Strategy — Manual vs Auto-Watch
**Should the scan be:**
- (a) **Manual only** — User clicks "Scan" or "Add Folder" (simpler, more predictable)
- (b) **Auto-watch** — Use `FileSystemEventHandler` to watch directories for changes
- **Recommendation:** (a) for MVP, (b) for Phase 2. Manual gives users control and avoids complexity.
- **Your call:** Is the auto-watch worth the Phase 1 complexity?

### Q3: Audio File Tag Editing
**Should Phase 1 include the ability to edit ID3 tags (title, artist, album)?**
- The user story says "metadata editor" is Phase 2, but users may expect basic tag editing with an MVP.
- **Recommendation:** Skip for Phase 1 (scope discipline). Users rename by re-tagging with external tools.
- **Your call:** Include basic tag editing in Phase 1 or defer to Phase 2?

### Q4: Audio Format Decoding on Windows
**Do you have a preference for the audio decoding backend?**
- (a) `just_audio` built-in (uses Windows Media Foundation — limited FLAC/OGG support)
- (b) Bundle FFmpeg binaries (full format support, larger binary size ~30 MB)
- (c) Use `mpv` as backend (excellent format support, but another dependency)
- **Recommendation:** (b) — Bundle FFmpeg for complete format support. Necessary for FLAC + OGG on Windows.
- **Your call:** Accept the ~30 MB binary size increase for full format support?

### Q5: Lyrics — LRC Only or Multiple Formats?
**Should the lyric editor support:**
- (a) **LRC only** — Most common, well-specified, easy to implement
- (b) **LRC + SRT + TTML** — More formats, more code, marginal user benefit
- **Recommendation:** (a) LRC only for Phase 1. Other formats can be added via community plugins in Phase 4.
- **Your call:** LRC only, or support additional formats?

### Q6: Playlist Format Portability
**Should playlists be exportable to standard formats?**
- (a) **Internal only** — Playlists exist only in SQLite
- (b) **Export to M3U/PLS** — Standard playlist formats, portable to other players
- **Recommendation:** (b) — M3U export is simple to implement and a high-value feature for user freedom.
- **Your call:** Include M3U export in Phase 1 or defer?

### Q7: App Bar Color / Custom Accent Integration
**Should the MVP include accent color customization from day one?**
- (a) **Yes — include a simple accent picker** (4-6 preset colors) in settings
- (b) **No — hardcode Cyan accent** for MVP, add customization in Phase 2
- **Recommendation:** (a) — Simple color picker is ~2 hours of work and anchors the "customizable" brand promise.
- **Your call:** Include accent color selection in Phase 1?

---

## 7. Task Dependency Graph

```
                        ┌─────────────┐
                        │   TASK 01   │  Project Scaffolding
                        └──────┬──────┘
                               │
                        ┌──────▼──────┐
                        │   TASK 02   │  Database Schema & Data Layer
                        └──────┬──────┘
                               │
            ┌──────────────────┼──────────────────┐
            │                  │                  │
     ┌──────▼──────┐   ┌──────▼──────┐          │
     │   TASK 03   │   │   TASK 04   │          │
     │File Scanner  │   │   Audio     │          │
     │             │   │   Engine    │          │
     └──────┬──────┘   └──────┬──────┘          │
            │                  │                  │
            └────────┬─────────┘                  │
                     │                           │
              ┌──────▼──────┐                    │
              │   TASK 05   │                    │
              │  Library UI │                    │
              └──────┬──────┘                    │
                     │                           │
              ┌──────▼──────┐                    │
              │   TASK 06   │◄───────────────────┘
              │Now Playing  │
              └──────┬──────┘
                     │
         ┌───────────┼───────────┐──────────────────┐
         │           │           │                  │
  ┌──────▼──────┐    │    ┌──────▼──────┐   ┌──────▼──────┐
  │   TASK 07   │    │    │  TASK 10   │   │  TASK 11   │
  │Browse Views │    │    │ Cover Art  │   │  Lyrics    │
  └──────┬──────┘    │    └────────────┘   └──────┬──────┘
         │           │                            │
  ┌──────▼──────┐    │                     ┌──────▼──────┐
  │   TASK 08   │    │                     │  TASK 12   │
  │ Playlists   │    │                     │ Equalizer  │
  └──────┬──────┘    │                     └────────────┘
         │           │
  ┌──────▼──────┐    │
  │   TASK 09   │◄───┘
  │Queue/Shuffle│
  └─────────────┘

Wave 1 (Foundation):   T01 ──→ T02
Wave 2 (Core Logic):   T03 ──→ T04
Wave 3 (Basic UI):     T05 ──→ T06
Wave 4 (Organization): T07 ──→ T08
Wave 5 (Advanced):     T09  T10  T11  T12
```

**Parallelization Opportunities:**
- Tasks 3 & 4 can be implemented in parallel after Task 2 (different engineers)
- Tasks 7 & 8 can be implemented in parallel after Task 5
- Tasks 10, 11, & 12 can be implemented in parallel after Task 6

**Critical Path** (minimum sequence, no parallelism):
`T01 → T02 → T03 → T05 → T06 → T09` (6 sequential steps)

All other tasks are off the critical path and can be parallelized.

---

## Appendix A: Prerequisites

Before starting implementation, the following must be installed:

| Tool | Version | Install Command / URL |
|------|---------|----------------------|
| **Flutter SDK** | ≥ 3.22 | https://docs.flutter.dev/get-started/install/windows |
| **Dart SDK** | ≥ 3.4 | Bundled with Flutter |
| **Windows SDK** | ≥ 10.0.22621 | Visual Studio 2022 Build Tools (Desktop development with C++) |
| **Git** | Already installed (2.55.0) | — |
| **SQLite CLI** (optional, for DB inspection) | Latest | `winget install SQLite.SQLite` |

### Flutter Windows Setup Checklist:
```powershell
# 1. Install Flutter
winget install Flutter.Flutter

# 2. Verify installation
flutter doctor -v

# 3. Enable Windows desktop support
flutter config --enable-windows-desktop

# 4. Verify Windows toolchain
flutter doctor -v
# Expected: "[✓] Windows Version" + "[✓] Visual Studio - develop for Windows"
```

---

## Appendix B: Table Relationships (ERD)

```
┌──────────────┐       ┌──────────────────┐       ┌──────────────┐
│    songs     │       │  playlist_songs   │       │  playlists   │
├──────────────┤       ├──────────────────┤       ├──────────────┤
│ id (PK)      │──┐    │ id (PK)          │    ┌──│ id (PK)      │
│ path         │  │    │ playlist_id (FK) │────┘  │ name         │
│ title        │  │    │ song_id (FK)     │       │ description  │
│ artist       │  │    │ position         │       │ creation_date │
│ album        │  │    │ date_added       │       │ modified_date │
│ ...          │  │    └──────────────────┘       │ sort_order   │
│ file_hash    │  │                               └──────────────┘
└──────────────┘  │
                  │    ┌──────────────────┐
                  │    │   cover_arts     │
                  │    ├──────────────────┤
                  └────│ id (PK)          │
                       │ song_id (FK)     │
                  ┌────│ album (nullable)  │
                  │    │ artist (nullable) │
                  │    │ image_path       │
                  │    │ is_custom        │
                  │    │ source           │
                  │    │ date_added       │
                  │    └──────────────────┘
                  │
                  │    ┌──────────────────┐
                  │    │    lyrics        │
                  │    ├──────────────────┤
                  └────│ id (PK)          │
                       │ song_id (FK)     │
                       │ lrc_content      │
                       │ is_synced        │
                       │ offset_ms        │
                       │ date_added       │
                       │ date_modified    │
                       └──────────────────┘

┌──────────────────┐
│  scan_directories│
├──────────────────┤
│ id (PK)          │
│ path             │
│ recursive        │
│ last_scanned     │
└──────────────────┘

┌──────────────────┐
│  app_settings     │
├──────────────────┤
│ key (PK)         │
│ value            │
└──────────────────┘
```

---

## Appendix C: Verification Testing Strategy

Each task's verification step is designed to be executable by a **solo developer** without external test infrastructure.

| Task | Primary Verification | Type |
|------|---------------------|------|
| T01 | `flutter analyze`, `flutter build` | Automated |
| T02 | `build_runner`, manual DB inspection | Automated + Manual |
| T03 | Manual: scan folder, verify DB | Manual |
| T04 | Manual: play 3 test files | Manual |
| T05 | Manual: browse, search, tap to play | Manual |
| T06 | Manual: full player UX walkthrough | Manual |
| T07 | Manual: browse 3 views, drill-down | Manual |
| T08 | Manual: create/edit/delete playlists | Manual |
| T09 | Manual: shuffle/queue/loop edge cases | Manual |
| T10 | Manual: pick, crop, apply cover art | Manual |
| T11 | Manual: type, sync, import, export | Manual |
| T12 | Manual: EQ presets, band sliders, speed | Manual |

**Note:** Comprehensive automated testing (unit + widget + integration) should be added in Phase 2's testing infrastructure milestone. For Phase 1, manual verification is acceptable for the MVP velocity goal.

---

*End of Phase 1 Plan — SonicVault MVP*
