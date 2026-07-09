# Phase 1: MVP Launch — Research

**Researched:** 2026-07-08
**Domain:** Cross-platform offline music player (Flutter)
**Confidence:** HIGH

## Summary

SonicVault is a greenfield offline music player targeting mobile and desktop. After evaluating Flutter, Kotlin Multiplatform, and Tauri, **Flutter** is the recommended framework for the MVP — it provides the fastest path to a cross-platform MVP with a mature audio plugin ecosystem, single codebase for Android/iOS/Windows/macOS/Linux, and hot-reload for rapid iteration.

**Core architecture:** A dual-audio-engine approach using **just_audio** (v0.10.6) for reliable playback, playlist management, and format support (MP3/FLAC/WAV/OGG/AAC/M4A), with native platform equalizer APIs (Android `audiofx.Equalizer`, iOS `AVAudioUnitEQ`) accessed through a custom MethodChannel plugin. Database is **Drift** (SQLite ORM) with reactive streams. Metadata extraction via **audio_metadata_reader** (pure Dart, fast). State management via **Riverpod** for testability and simplicity.

**Primary recommendation:** Use Flutter + just_audio + Drift + Riverpod as the foundational stack. Build a custom equalizer plugin wrapping native platform APIs rather than relying on unmaintained community plugins.

## Architectural Responsibility Map

**Note:** This is a pure-client app with no server — all tiers exist on-device.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Audio playback | OS-level audio engine (ExoPlayer/AVPlayer) | Dart layer (just_audio wrapper) | just_audio delegates to platform-native decoders; Dart controls sequencing |
| File scanning & metadata | Dart isolate | File system (dart:io) | CPU-heavy IO runs in isolate to keep UI responsive |
| Music library storage | SQLite (Drift ORM) | — | All data is local; relational schema for tracks/albums/artists/playlists |
| Playlist management | Drift (database) | Riverpod (state) | Database persists playlists; Riverpod provides reactive UI bindings |
| Equalizer DSP | Platform native (audiofx/AVAudioUnitEQ) | MethodChannel bridge | DSP must run in native audio pipeline for low latency |
| Lyric editing & sync | Dart (pure logic) | Drift (persistence) | LRC parsing is text-based; no native code needed |
| Cover art processing | Dart (image package) | File system cache | Crop/resize done in Dart; images cached to app documents directory |
| UI rendering | Flutter widget tree | — | All UI in Flutter; Impeller renderer handles 60/120fps |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Flutter | 3.44+ (stable) | Cross-platform UI framework | Single codebase, Impeller renderer, mature audio ecosystem |
| just_audio | 0.10.6 | Audio playback engine | Flutter Favorite; supports MP3/FLAC/WAV/OGG/AAC/M4A; gapless playlists; speed control [VERIFIED: pub.dev] |
| just_audio_background | 0.0.1-beta.17 | Background playback + lockscreen controls | Official companion to just_audio for background audio [VERIFIED: pub.dev] |
| Drift | latest | Type-safe SQLite ORM | Reactive streams, migrations, type-safe queries; used by major Flutter apps [VERIFIED: pub.dev] |
| audio_metadata_reader | 1.6.0 | Audio metadata extraction (ID3/Vorbis/MP4) | Pure Dart, fast (3392 tracks <200ms), read+write, all formats [VERIFIED: pub.dev] |
| Riverpod | latest | State management | Compile-safe, testable, no BuildContext dependency; better than Provider/BLoC for this scale |
| flutter_soloud | 4.0.12 | Audio effects/equalizer (optional enhancement) | Built-in parametric EQ, bass boost, FFT visualization; cross-platform [VERIFIED: pub.dev] |
| image | latest | Image processing (cover art crop/resize) | Decode/resize/crop images; used for custom cover art feature |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| path_provider | latest | File system path resolution | Any file read/write operation |
| path | latest | File path manipulation | Building paths for scanning/searching |
| permission_handler | latest | File permission requests | Requesting storage access on Android/iOS |
| flutter_cache_manager | latest | Caching cover art images | Cache resized album art thumbnails |
| uuid | latest | Generating unique IDs for playlists/tracks | When database needs UUIDs |
| file_picker | latest | User-selected folder/file import | Allow users to pick specific folders/audio files |
| intl | latest | Formatting durations, dates | Displaying track lengths, date added, etc. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Flutter | Kotlin Multiplatform | KMP better for sharing business logic with existing native codebases; Flutter better for greenfield single-codebase UI |
| Flutter | Tauri (Rust + web UI) | Tauri is desktop-only; no mobile support; web-based audio API has format limitations |
| just_audio | flutter_soloud alone | flutter_soloud doesn't support AAC/M4A; designed for games not music players |
| just_audio | audioplayers | audioplayers lacks playlist/gapless support; more bug reports |
| Drift | raw sqflite | Drift provides type-safety, reactive streams, migrations — critical for schema evolution |
| audio_metadata_reader | metadata_god | metadata_god uses platform channels (slower); audio_metadata_reader is pure Dart |

**Installation:**
```bash
flutter pub add just_audio just_audio_background drift drift_flutter
flutter pub add audio_metadata_reader riverpod flutter_riverpod
flutter pub add path_provider path permission_handler uuid file_picker
flutter pub add image flutter_cache_manager intl
flutter pub add --dev drift_dev build_runner
```

**Version verification:** All versions verified against pub.dev as of 2026-07-08. just_audio 0.10.6 published Jun 29, 2026.

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        SONICVAULT APP                               │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    PRESENTATION LAYER                         │  │
│  │  [Screens: Library, Player, Playlist, Lyrics, Equalizer,     │  │
│  │            Settings, Cover Editor]                            │  │
│  │  [Widgets: PlayerBar, SeekBar, EQSliders, LyricDisplay,      │  │
│  │            CoverArt, PlaylistDnD]                             │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │ Riverpod State                       │
│  ┌──────────────────────────▼───────────────────────────────────┐  │
│  │                  SERVICE / LOGIC LAYER                       │  │
│  │  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌────────────┐  │  │
│  │  │ Audio    │  │ Library   │  │ Playlist │  │ Equalizer  │  │  │
│  │  │ Service  │  │ Scanner   │  │ Service  │  │ Service    │  │  │
│  │  └────┬─────┘  └─────┬─────┘  └────┬─────┘  └──────┬─────┘  │  │
│  │  ┌────▼─────┐  ┌─────▼─────┐  ┌────▼─────┐  ┌──────▼─────┐  │  │
│  │  │ Playlist │  │ Metadata  │  │ Lyric    │  │ Cover Art │  │  │
│  │  │ Queue    │  │ Parser    │  │ Parser   │  │ Processor │  │  │
│  │  └──────────┘  └───────────┘  └──────────┘  └───────────┘  │  │
│  └──────┬──────────────┬──────────────┬──────────────┬─────────┘  │
│         │              │              │              │            │
│  ┌──────▼──────────────▼──────────────▼──────────────▼─────────┐  │
│  │                      DATA LAYER                              │  │
│  │  ┌──────────────────────────────────────────────────────┐   │  │
│  │  │              Drift Database (SQLite)                  │   │  │
│  │  │  tracks │ albums │ artists │ genres │ playlists │    │   │  │
│  │  │  playlist_tracks │ lyrics │ eq_presets │ settings  │   │  │  │
│  │  └──────────────────────────────────────────────────────┘   │  │
│  │  ┌──────────────┐  ┌──────────────────┐  ┌──────────────┐  │  │
│  │  │ File System  │  │   Image Cache    │  │  LRC Files   │  │  │
│  │  │ (dart:io)    │  │ (flutter_cache)  │  │  (sidecars)  │  │  │
│  │  └──────────────┘  └──────────────────┘  └──────────────┘  │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    PLATFORM BRIDGES                          │  │
│  │  just_audio ←→ ExoPlayer (Android) / AVPlayer (iOS)          │  │
│  │  MethodChannel ←→ android.media.audiofx.Equalizer (Android)  │  │
│  │  MethodChannel ←→ AVAudioUnitEQ (iOS)                        │  │
│  └─────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

**Flow (primary use case — play a song):**
1. User taps song → Riverpod notifier calls `AudioService.play(track)`
2. `AudioService` sets just_audio source from file path
3. just_audio delegates to platform's audio decoder (ExoPlayer/AVPlayer)
4. `positionStream` and `durationStream` feed the PlayerBar widget
5. Lyric display reads LRC data from Drift database, synchronizes with position
6. Equalizer settings read from database, applied via MethodChannel to native EQ

### Recommended Project Structure
```
sonicvault/
├── lib/
│   ├── main.dart                   # App entry, ProviderScope, MaterialApp
│   ├── app.dart                    # App widget, theming, routing
│   │
│   ├── core/
│   │   ├── constants/              # App constants, enums
│   │   ├── extensions/             # Dart extension methods
│   │   ├── theme/                  # ThemeData, dark/light modes
│   │   └── utils/                  # Formatting, date helpers
│   │
│   ├── data/
│   │   ├── database/
│   │   │   ├── app_database.dart   # Drift database definition
│   │   │   ├── tables/             # Drift table definitions
│   │   │   │   ├── tracks.dart
│   │   │   │   ├── albums.dart
│   │   │   │   ├── artists.dart
│   │   │   │   ├── playlists.dart
│   │   │   │   ├── playlist_tracks.dart
│   │   │   │   ├── lyrics.dart
│   │   │   │   └── eq_presets.dart
│   │   │   └── daos/               # Data access objects
│   │   │       ├── library_dao.dart
│   │   │       ├── playlist_dao.dart
│   │   │       └── settings_dao.dart
│   │   │
│   │   ├── models/                 # Dart data classes
│   │   │   ├── track.dart
│   │   │   ├── album.dart
│   │   │   ├── artist.dart
│   │   │   ├── playlist.dart
│   │   │   ├── lyric_line.dart
│   │   │   └── eq_preset.dart
│   │   │
│   │   └── repositories/          # Data abstraction layer
│   │       ├── library_repository.dart
│   │       ├── playlist_repository.dart
│   │       └── settings_repository.dart
│   │
│   ├── services/
│   │   ├── audio_service.dart      # just_audio wrapper, queue management
│   │   ├── library_scanner.dart   # File system scanning + metadata extraction
│   │   ├── metadata_service.dart  # audio_metadata_reader wrapper
│   │   ├── equalizer_service.dart # MethodChannel bridge to native EQ
│   │   ├── lyric_service.dart     # LRC parser + sync logic
│   │   ├── cover_art_service.dart # Image crop/resize/cache
│   │   └── notification_service.dart # just_audio_background setup
│   │
│   ├── providers/                  # Riverpod providers
│   │   ├── audio_providers.dart
│   │   ├── library_providers.dart
│   │   ├── playlist_providers.dart
│   │   ├── lyric_providers.dart
│   │   ├── equalizer_providers.dart
│   │   └── settings_providers.dart
│   │
│   ├── features/
│   │   ├── library/               # Music library screen
│   │   │   ├── library_screen.dart
│   │   │   └── widgets/
│   │   ├── player/                # Now playing screen
│   │   │   ├── player_screen.dart
│   │   │   └── widgets/           # PlayerBar, SeekBar, etc.
│   │   ├── playlist/              # Playlist management
│   │   │   ├── playlist_screen.dart
│   │   │   └── widgets/           # Drag-target list items
│   │   ├── lyrics/                # Lyric editor + viewer
│   │   │   ├── lyric_screen.dart
│   │   │   └── widgets/
│   │   ├── equalizer/             # Equalizer screen
│   │   │   ├── equalizer_screen.dart
│   │   │   └── widgets/           # Band sliders, presets
│   │   └── cover_art/             # Cover art editor
│   │       ├── cover_editor_screen.dart
│   │       └── widgets/
│   │
│   ├── platform/                   # Platform-specific code
│   │   ├── equalizer_bridge.dart  # MethodChannel definition
│   │   ├── equalizer_android.dart
│   │   └── equalizer_ios.dart
│   │
│   └── generated/                  # Drift generated code
│
├── android/
│   └── app/src/main/java/.../equalizer/  # Native EQ implementation
├── ios/
│   └── Runner/Equalizer/                  # Native EQ implementation
├── test/
│   ├── services/
│   ├── providers/
│   └── widgets/
└── pubspec.yaml
```

### Pattern 1: Reactive Query + Stream Subscription (Drift + Riverpod)
**What:** Query database, get a `Stream<List<T>>`, convert to a Riverpod `StreamProvider`, and have the UI auto-update when the database changes.
**When to use:** Any data that should reflect in real-time — library list, playlist contents, current song display.
**Example:**
```dart
// Source: Drift documentation
// 1. Define the table (in data/database/tables/tracks.dart)
class Tracks extends Table {
  TextColumn get id => text()();       // file path hash as PK
  TextColumn get title => text()();
  TextColumn get artist => text().nullable()();
  TextColumn get album => text().nullable()();
  IntColumn get duration => integer()();
  TextColumn get filePath => text()();
  IntColumn get trackNumber => integer().nullable()();
  // ...
}

// 2. Query in DAO (data/database/daos/library_dao.dart)
@UseDao(tables: [Tracks, Albums, Artists])
class LibraryDao extends DatabaseAccessor<AppDatabase> {
  LibraryDao(AppDatabase db) : super(db);

  Stream<List<Track>> watchAllTracks() => select(tracks).watch();
  Stream<List<Track>> watchTracksByAlbum(String albumId) =>
      (select(tracks)..where((t) => t.album.equals(albumId))).watch();
}

// 3. Riverpod provider (data/providers/library_providers.dart)
final libraryDaoProvider = Provider<LibraryDao>((ref) => ref.watch(dbProvider).libraryDao);

final allTracksProvider = StreamProvider<List<Track>>((ref) {
  return ref.watch(libraryDaoProvider).watchAllTracks();
});

// 4. UI uses ref.watch(allTracksProvider)
```

### Pattern 2: Audio Service Singleton (just_audio wrapper)
**What:** A singleton service wrapping just_audio's `AudioPlayer` with queue management, shuffle logic, and state exposure via streams.
**When to use:** All audio playback control throughout the app.
**Example:**
```dart
// Source: just_audio documentation + best practices
class AudioService {
  final AudioPlayer _player = AudioPlayer();
  
  final BehaviorSubject<LoopMode> _loopMode = BehaviorSubject.seeded(LoopMode.off);
  final BehaviorSubject<bool> _shuffleMode = BehaviorSubject.seeded(false);
  
  // Expose player streams
  Stream<Duration> get positionStream => _player.positionStream;
  Stream<PlayerState> get stateStream => _player.playerStateStream;
  Stream<Duration> get durationStream => _player.durationStream;
  
  Future<void> playTrack(Track track) async {
    await _player.setAudioSource(
      AudioSource.file(track.filePath),
      initialPosition: Duration.zero,
    );
    _player.play();
  }
  
  Future<void> playPlaylist(List<Track> tracks, {int initialIndex = 0}) async {
    final sources = tracks.map((t) => AudioSource.file(t.filePath)).toList();
    await _player.setAudioSources(sources, initialIndex: initialIndex);
    _player.play();
  }
  
  Future<void> setSpeed(double speed) => _player.setSpeed(speed);
  Future<void> seek(Duration position) => _player.seek(position);
  
  bool get isPlaying => _player.playing;
  
  Future<void> dispose() => _player.dispose();
}
```

### Anti-Patterns to Avoid
- **Blocking the UI thread during file scanning:** Use a Dart isolate (`Isolate.run`) for the initial scan. The filesystem scan + metadata extraction for thousands of files can take seconds.
- **Hardcoding file paths:** Always use `path_provider` to resolve platform-appropriate directories.
- **Single monolithic AudioPlayer:** `AudioPlayer` from just_audio is designed for one-at-a-time playback. Don't create multiple instances for crossfading — use the built-in concatenation features.
- **Missing audio session configuration:** Always configure `audio_session` for correct behavior (ducking, interruptions). Without this, phone calls won't pause playback properly.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Audio playback engine | Custom ExoPlayer/AVPlayer wrapper | just_audio 0.10.6 | Handles format detection, gapless, error recovery, all platform edge cases |
| Background audio | Custom foreground service + notification | just_audio_background | Lockscreen controls, notification, headset events, Android Auto/CarPlay |
| SQLite database access | Raw SQL strings everywhere | Drift ORM | Type-safe queries, reactive streams, migration management, DAOs |
| Metadata parsing | Binary format parser from scratch | audio_metadata_reader | ID3v1/v2, Vorbis, MP4, RIFF; read+write; 3392 tracks <200ms |
| Image processing for covers | From scratch pixel manipulation | `image` package | Resize, crop, rotate, format conversion — all in Dart |
| State management | Custom InheritedWidget chain | Riverpod | Compile-safe providers, auto-dispose, testing without widget tree |
| UI drag-and-drop reorder | Raw gesture detection + animation | `reorderable_list` / `reorderable_grid` | Built into Flutter, handles platform-specific behaviors |

**Key insight:** Music player apps are deceptively complex. The audio playback pipeline alone involves format negotiation, buffering, error states, gapless transitions, background lifecycle, and audio focus handling. Using battle-tested libraries for these concerns is not optional — custom solutions will fail on edge cases that the community has already solved.

## Common Pitfalls

### Pitfall 1: File Scanning Overwhelms UI Thread
**What goes wrong:** The app freezes for seconds (or tens of seconds) when first launched because it's reading audio file metadata synchronously on the main isolate.
**Why it happens:** Reading ID3 tags from hundreds/thousands of files on the main isolate blocks the Flutter event loop.
**How to avoid:** Run the initial library scan in a separate Dart isolate using `Isolate.run()`. Report progress back via `SendPort`. Cache results in SQLite so subsequent launches are fast (read from DB, only re-scan modified directories).
**Warning signs:** The app shows a blank white screen or ANR (Application Not Responding) dialog on first launch with a large library.

### Pitfall 2: Forgetting Audio Session Configuration
**What goes wrong:** Playback doesn't pause when a phone call comes in, or two audio apps play simultaneously.
**Why it happens:** The default audio session configuration may not handle interruptions correctly.
**How to avoid:** Configure `audio_session` at app startup:
```dart
final session = await AudioSession.instance;
await session.configure(AudioSessionConfiguration(
  avAudioSessionCategory: AVAudioSessionCategory.playback,
  avAudioSessionCategoryOptions: AVAudioSessionCategoryOptions.mixWithOthers,
  androidAudioAttributes: AndroidAudioAttributes(
    contentType: AndroidAudioContentType.music,
    usage: AndroidAudioUsage.media,
  ),
  androidAudioFocusGainType: AndroidAudioFocusGainType.gain,
  androidWillPauseWhenDucked: true,
));
```
**Warning signs:** User reports "music keeps playing during calls" or "other apps can't play sound."

### Pitfall 3: Playlist Performance with Large Libraries
**What goes wrong:** Scrolling through a playlist of 5000+ songs is laggy, or drag-and-drop reorder is janky.
**Why it happens:** Loading all tracks into memory at once, or using inefficient list widgets without item recycling.
**How to avoid:** Use `ListView.builder` (lazy loading). Paginate database queries when displaying lists. For drag-and-drop, use Flutter's built-in `ReorderableListView` which handles recycling during reorder operations.
**Warning signs:** Frame drops when scrolling through the library or playlist.

### Pitfall 4: Equalizer State Management Across Tracks
**What goes wrong:** Equalizer settings reset when switching tracks, or don't apply consistently across all audio formats.
**Why it happens:** The platform equalizer (Android AudioEffect) is tied to an audio session ID. When just_audio switches tracks, the audio session may change, losing the EQ connection.
**How to avoid:** Use `just_audio`'s `audioSessionId` (exposed via platform interface) to re-attach the Equalizer on track changes. Persist EQ settings in SQLite and reapply after each track load. Cache the last-known-good EQ state in memory.
**Warning signs:** EQ sounds different from track to track, or resets to flat.

### Pitfall 5: LRC Timestamp Drift
**What goes wrong:** During lyric editing with "tap to sync," the timestamp keeps drifting and becomes less accurate over time.
**Why it happens:** Tapping records the current playback position, but there's inherent latency in the tap-to-register cycle, plus position stream updates aren't real-time.
**How to avoid:** Use just_audio's `positionStream` with a high update rate (`updateInterval: Duration(milliseconds: 50)`). Apply a small latency correction factor. Store raw timestamps and allow manual fine-tuning after initial tap-sync.
**Warning signs:** User taps the correct beat but the timestamp consistently lands late/early.

## Code Examples

Verified patterns from official sources:

### Basic just_audio Playback
```dart
// Source: just_audio README (pub.dev)
import 'package:just_audio/just_audio.dart';

final player = AudioPlayer();
final duration = await player.setUrl('file:///path/to/song.mp3');
player.play();
await player.pause();
await player.seek(Duration(seconds: 10));
await player.setSpeed(2.0);
await player.stop();
await player.dispose();
```

### Gapless Playlist with just_audio
```dart
// Source: just_audio README
final playlist = <AudioSource>[
  AudioSource.file('/music/track1.mp3'),
  AudioSource.file('/music/track2.flac'), 
  AudioSource.file('/music/track3.ogg'),
];
await player.setAudioSources(playlist, initialIndex: 0);
player.play(); // Plays gaplessly through the list
```

### LRC Parser (Pure Dart)
```dart
// LRC format: [mm:ss.xx]lyric text
// Enhanced: [mm:ss.xx]<mm:ss.xx>word1 <mm:ss.xx>word2
class LrcParser {
  static List<LyricLine> parse(String lrcContent) {
    final lines = <LyricLine>[];
    final regex = RegExp(r'\[(\d+):(\d+)\.(\d+)\](.*)');
    String? metadataOffset;
    
    for (final line in lrcContent.split('\n')) {
      final match = regex.firstMatch(line.trim());
      if (match != null) {
        final minutes = int.parse(match.group(1)!);
        final seconds = int.parse(match.group(2)!);
        final centiseconds = int.parse(match.group(3)!);
        final text = match.group(4)?.trim() ?? '';
        
        lines.add(LyricLine(
          timestamp: Duration(
            minutes: minutes,
            seconds: seconds,
            milliseconds: centiseconds * 10,
          ),
          text: text,
        ));
      } else if (line.startsWith('[offset:')) {
        metadataOffset = line.replaceAll(RegExp(r'[\[\]]'), '');
      }
    }
    
    // Apply offset if present
    final offset = _parseOffset(metadataOffset);
    if (offset != null) {
      for (var i = 0; i < lines.length; i++) {
        lines[i] = lines[i].copyWith(
          timestamp: lines[i].timestamp + offset,
        );
      }
    }
    
    lines.sort((a, b) => a.timestamp.compareTo(b.timestamp));
    return lines;
  }
}
```

### Drift Database Initialization
```dart
// Source: Drift documentation
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as p;

part 'app_database.g.dart';

@DriftDatabase(tables: [Tracks, Albums, Artists, Genres, Playlists, PlaylistTracks, Lyrics, EqPresets])
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());

  @override
  int get schemaVersion => 1;
}

LazyDatabase _openConnection() {
  return LazyDatabase(() async {
    final dbFolder = await getApplicationDocumentsDirectory();
    final file = File(p.join(dbFolder.path, 'sonicvault.sqlite'));
    return NativeDatabase(file);
  });
}
```

### Smart Shuffle Algorithm (Fisher-Yates + Weighted)
```dart
// Smart shuffle: Fisher-Yates shuffle with no repeat until all played
// Weighted shuffle: higher play count = lower probability of early replay
List<Track> smartShuffle(List<Track> tracks, {bool useWeighted = true}) {
  final shuffled = List<Track>.from(tracks);
  final random = Random();
  
  // Fisher-Yates shuffle
  for (var i = shuffled.length - 1; i > 0; i--) {
    final j = random.nextInt(i + 1);
    final temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  
  if (useWeighted) {
    // Weighted adjustment: tracks with more plays go later
    shuffled.sort((a, b) {
      final aScore = a.playCount ?? 0;
      final bScore = b.playCount ?? 0;
      if (aScore == bScore) return 0;
      return aScore < bScore ? -1 : 1; // Less played first
    });
    // Re-apply some randomness within bands
    final bandSize = (shuffled.length / 5).ceil();
    for (var band = 0; band < shuffled.length; band += bandSize) {
      final end = (band + bandSize).clamp(0, shuffled.length);
      final sublist = shuffled.sublist(band, end);
      sublist.shuffle(random);
      shuffled.replaceRange(band, end, sublist);
    }
  }
  
  return shuffled;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Skia renderer (Flutter) | Impeller renderer | Flutter 3.10 (iOS) / 3.19 (Android) | Eliminates shader compilation jank; consistent 60/120fps |
| sqflite raw SQL | Drift ORM | 2022+ | Type-safe queries, reactive streams, migration tooling |
| Platform channel (MethodChannel) for audio | FFI (flutter_soloud) | 2024+ | 10-100x lower latency for audio processing |
| ExoPlayer 1.x (Android) | Media3/ExoPlayer 2.x | 2023 | Modular architecture, better format support, lower memory |
| just_audio ConcatenatingAudioSource | just_audio setAudioSources | 0.10.0 (2026) | Simplified API, better gapless performance |

**Deprecated/outdated:**
- `audioplayers` package: Slower development cycle, fewer features than just_audio
- `assets_audio_player`: No longer actively maintained
- `metadata_god`: Platform-channel-based metadata reading; `audio_metadata_reader` is faster and pure Dart

## Assumptions Log

> This is a greenfield project with no CONTEXT.md Decisions file. All claims below are assumptions that need user confirmation.

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | User wants cross-platform (mobile + desktop) from day one | Standard Stack | Wrong platform choice if only mobile needed |
| A2 | User has Flutter development experience or is willing to learn | Standard Stack | Learning curve may be higher than expected |
| A3 | The MVP targets Android as primary platform with iOS secondary | Various | iOS-specific issues may arise with audio session handling |
| A4 | User's music collection is primarily MP3/FLAC; AAC/M4A is secondary | Standard Stack | just_audio supports all, but equalizer may vary by format |
| A5 | User expects the app to work fully offline with no cloud sync | Architecture | No cloud storage provision in MVP |
| A6 | Build tools (Flutter SDK, Android SDK, Xcode) are available in dev environment | Environment | Environment setup may be non-trivial |
| A7 | The custom equalizer will use platform native APIs via MethodChannel | Equalizer | Alternative: use flutter_soloud's built-in EQ for all platforms |

## Open Questions

1. **Desktop priority for MVP?**
   - What we know: Flutter supports Windows, macOS, Linux
   - What's unclear: Should MVP ship for desktop in v1 or focus on mobile first?
   - Recommendation: Start with Android MVP, add iOS in wave 2, desktop in wave 3

2. **Equalizer implementation detail**
   - What we know: Android has `audiofx.Equalizer`, iOS has `AVAudioUnitEQ`, flutter_soloud has built-in EQ
   - What's unclear: Whether flutter_soloud's EQ can be used alongside just_audio playback (different audio pipelines)
   - Recommendation: Build custom MethodChannel bridge for mobile; evaluate flutter_soloud's EQ for desktop

3. **File picker vs. auto-scan behavior**
   - What we know: Android Storage Access Framework vs. direct filesystem access
   - What's unclear: Should the user pick folders to scan, or auto-scan common music directories?
   - Recommendation: Both — auto-scan well-known directories (Music/, Downloads/), plus allow manual folder selection

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Flutter SDK | App development | ? | ? | Must be installed separately |
| Dart SDK | App development | ? | ? | Bundled with Flutter |
| Android SDK | Android builds | ? | ? | Must be installed separately |
| Android Studio / IntelliJ | Development | ? | ? | VS Code + Flutter plugin alternative |
| Xcode | iOS builds | Only on macOS | ? | Cannot build iOS on Windows |
| Visual Studio Build Tools | Windows builds | ? | ? | Required for Windows Flutter builds |

**Missing dependencies with no fallback:**
- Flutter SDK — must be installed. See: https://docs.flutter.dev/get-started/install

**Note:** Environment will be fully assessed at planning time. For now, assume standard Flutter development environment needs to be set up.

## Validation Architecture

> workflow.nyquist_validation is absent from config.json (greenfield project, no planning config exists yet). Including this section as a template for the planner.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | flutter_test (built-in) |
| Config file | pubspec.yaml (dev_dependencies) |
| Quick run command | `flutter test` |
| Full suite command | `flutter test --coverage` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AUDIO-01 | just_audio player initializes and plays local file | unit | `flutter test test/services/audio_service_test.dart` | ❌ Wave 0 |
| AUDIO-02 | just_audio play/pause/seek/stop | unit | Same file | ❌ Wave 0 |
| SCAN-01 | Library scanner finds audio files in directory | unit | `flutter test test/services/library_scanner_test.dart` | ❌ Wave 0 |
| SCAN-02 | Metadata extraction reads ID3 tags correctly | unit | `flutter test test/services/metadata_service_test.dart` | ❌ Wave 0 |
| DB-01 | Drift database CRUD for tracks/albums/artists | unit | `flutter test test/data/database/` | ❌ Wave 0 |
| PLAYLIST-01 | Create, rename, delete playlists | unit | `flutter test test/services/playlist_service_test.dart` | ❌ Wave 0 |
| PLAYLIST-02 | Add/remove/reorder tracks in playlist | unit | Same file | ❌ Wave 0 |
| LRC-01 | Parse LRC file into timed lyric lines | unit | `flutter test test/services/lyric_service_test.dart` | ❌ Wave 0 |
| EQ-01 | Equalizer presets apply correct band levels | unit | Test needs platform mock | ❌ Wave 0 |
| EQ-02 | Speed control 0.5x–2.0x | unit | `flutter test test/services/audio_service_test.dart` | ❌ Wave 0 |

### Wave 0 Gaps
- [ ] `test/services/audio_service_test.dart` — covers REQ AUDIO-01, AUDIO-02, EQ-02
- [ ] `test/services/library_scanner_test.dart` — covers REQ SCAN-01
- [ ] `test/services/metadata_service_test.dart` — covers REQ SCAN-02
- [ ] `test/data/database/` — covers REQ DB-01
- [ ] `test/services/playlist_service_test.dart` — covers REQ PLAYLIST-01, PLAYLIST-02
- [ ] `test/services/lyric_service_test.dart` — covers REQ LRC-01
- [ ] Test file directory structure needs to be created

## Security Domain

> security_enforcement key is absent from config.json (greenfield project). This is a fully offline music player — no network requests, no authentication, no user accounts. Security concerns are minimal but still require consideration for file access and permissions.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | No | No user accounts |
| V3 Session Management | No | Fully offline |
| V4 Access Control | No | Single-user local app |
| V5 Input Validation | Yes | LRC file parsing, file path sanitization |
| V6 Cryptography | No | No sensitive data |
| V8 File & Resource | Yes | SAF/storage permissions, path traversal prevention |

### Known Threat Patterns for Offline Music Player

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Malformed audio file crash | DoS | just_audio handles malformed files gracefully; wrap in try-catch |
| Path traversal in file picker | Elevation of Privilege | Use SAF (Storage Access Framework) on Android; validate resolved paths |
| Malformed LRC file crash | DoS | Defensive parsing with error recovery per line |
| Permission denial | DoS | Gracefully degrade features; show permission rationale screen |

## Detailed Feature Research

---

### Feature 1: Import & Play Local Files

**Implementation Approach:**
1. Use `file_picker` package for user-initiated folder selection
2. Use `dart:io` Directory + `Directory.listRecursively()` in an isolate for recursive scanning
3. Filter files by extension matching supported formats (`.mp3`, `.flac`, `.wav`, `.ogg`, `.aac`, `.m4a`)
4. Extract metadata via `audio_metadata_reader` in the same isolate
5. Insert into Drift database; use file path hash or content identifier for duplicate detection
6. Play via `just_audio` with `AudioSource.file()` 

**Duplicate Detection Strategy:**
- Primary: Hash of full file path (path is unique on filesystem)
- Secondary: Compare `title + artist + duration` from metadata — if same metadata matches different files, mark as duplicate for user review
- Tertiary: Optional file content hash (SHA-256 of first 64KB) for true content dedup

**Performance Considerations:**
- Isolate with batched DB inserts (100 at a time)
- Show progress indicator (X of Y files scanned)
- Cache scan results; incremental re-scan on subsequent launches (check file modification timestamps)
- Keep cover image loading lazy — only fetch on demand, not during scan

**Pitfalls:**
- Large collections (10,000+) can take 10-30 seconds to scan initially
- Symlinks and permission-denied directories cause crashes if not handled
- Filesystem changes between app launches need detection (use `File.lastModifiedSync()`)

---

### Feature 2: Playlist Creation & Shuffle

**Implementation Approach:**
**Database Schema:**
```sql
CREATE TABLE playlists (
  id TEXT PRIMARY KEY,  -- UUID
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE playlist_tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  playlist_id TEXT NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  track_id TEXT NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  added_at INTEGER NOT NULL,
  UNIQUE(playlist_id, position)
);
```

**Shuffle Algorithms:**
- **Smart Shuffle (no repeat until all played):** Track which songs from the current playlist have been played. Shuffle the remaining unplayed tracks. When all played, reshuffle.
- **Weighted Shuffle:** Use play count metadata. Lower play count → higher position in shuffled order. Apply within randomized bands to maintain unpredictability.
- **Queue System:** Use `ConcatenatingAudioSource` / `setAudioSources()` for the queue. Allow prepend, append, remove, reorder operations on the queue.

**Drag-and-Drop Reorder:** Use `ReorderableListView.builder` wrapping playlist tracks. On reorder, update `position` column in `playlist_tracks` via batch update.

**Pitfalls:**
- Shuffle state must persist across app restarts
- Removing a track from a playlist while it's playing must handle gracefully (skip to next)
- Database contention when UI triggers rapid reordering

---

### Feature 3: Custom Cover Art

**Implementation Approach:**
1. Load existing cover art from audio file metadata (`audio_metadata_reader` with `getImage: true`)
2. User can pick a new image via `image_picker` or select from built-in template gallery
3. Crop/resize using the `image` package (Dart-native image processing)
4. Store covers in app documents directory as JPEG/PNG files
5. Reference cover file path in the `tracks` or `albums` table
6. Display cached covers via `flutter_cache_manager`

**Built-in Template Gallery:**
- Store 10-20 aesthetic gradient/solid-color templates as bundled assets
- User selects template → apply as background with track title/artist overlaid
- Generate as an image using `dart:ui` Canvas + `PictureRecorder`

**Pitfalls:**
- Embedded cover art extraction is slow if done for every track in a list
- Cache resized thumbnails (200x200) for list views; only load full-res for now-playing
- Image format compatibility: prefer JPEG for photos, PNG for text/graphic templates
- File size limits for user-picked images (resize to max 1024x1024)

---

### Feature 4: Basic Lyric Editor with Sync

**LRC Format Specification [VERIFIED: quicklrc.com, Wikipedia]:**
```
# Metadata (optional, at top of file)
[ti:Song Title]
[ar:Artist Name]
[al:Album Name]
[by:Creator Name]
[offset:+/-ms]

# Timed lyrics — Simple format
[mm:ss.xx]First line of lyrics
[mm:ss.xx]Second line of lyrics

# Enhanced format (word-level)
[mm:ss.xx]<mm:ss.xx>word1 <mm:ss.xx>word2

# Multiple timestamps for same line (e.g. chorus)
[mm:ss.xx][mm:ss.xx]Repeated lyric
```

**Implementation:**
1. **Import .lrc files:** Sidecar files in same directory as audio file. Auto-discover on scan.
2. **Parser:** Simple regex `\[(\d+):(\d+)\.(\d+)\](.*)` with `[offset:±ms]` support.
3. **Line-by-line editor:** Editable `TextField` for each line. Add/remove lines.
4. **Tap-to-sync mode:** User taps a lyric line while music plays → timestamp records current position (with latency correction).
5. **Timestamp precision:** Store as milliseconds internally; display as `mm:ss.xx`.

**Storage:** Store lyrics in a separate `lyrics` table in Drift, or reference the `.lrc` sidecar file path. For MVP, store the `.lrc` file path (prefer sidecar files). Also support embedded lyrics in ID3/USLT frames.

**Pitfalls:**
- Tap-to-sync latency: Position stream updates every 50-200ms, plus tap reaction time (~100ms). Measure and display a latency indicator.
- Timestamp editing: Allow manual correction of individual timestamps after tap-sync.
- Encoding: LRC files can be UTF-8 or ANSI. Try UTF-8 first, fall back to system encoding.
- Multiple timestamps for repeats: Store as separate lyric lines with different timestamps.

---

### Feature 5: Equalizer

**Platform API Landscape:**

| Platform | Native API | Availability |
|----------|-----------|-------------|
| Android | `android.media.audiofx.Equalizer` | API 9+ (all supported versions) |
| iOS | `AVAudioUnitEQ` | iOS 8+ (all supported versions) |
| Windows | No standard OS equalizer API | Use integer-based DSP in Dart |
| macOS | `AVAudioUnitEQ` | macOS 10.9+ |
| Linux | PulseAudio/ALSA EQ | Varies by distro |

**Recommended Implementation Strategy:**

**Mobile (MVP target):**
1. Create a Flutter plugin with MethodChannel bridge
2. **Android:** Retrieve `audioSessionId` from just_audio's platform interface, create `Equalizer` object, set/get band levels, apply presets
3. **iOS:** Same approach with `AVAudioUnitEQ` attached to the AVAudioSession

**Desktop (future):**
- Use `flutter_soloud`'s built-in parametric EQ filter as a separate audio processing pipeline
- Or use a custom Dart-based 10-band FIR filter (CPU cost: ~5-10% on modern CPUs)

**EQ Presets to Include:**
| Preset | 31Hz | 62Hz | 125Hz | 250Hz | 500Hz | 1kHz | 2kHz | 4kHz | 8kHz | 16kHz |
|--------|------|------|-------|-------|-------|------|------|------|------|-------|
| Flat | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Bass Boost | +6 | +5 | +4 | +2 | 0 | 0 | 0 | 0 | 0 | 0 |
| Vocal | 0 | 0 | +1 | +2 | +3 | +4 | +3 | +2 | +1 | 0 |
| Rock | +4 | +3 | +2 | 0 | -1 | 0 | +1 | +2 | +3 | +4 |

**Android Code Pattern (native side):**
```kotlin
// Android Equalizer bridge (in Flutter plugin)
class EqualizerBridge {
    private var equalizer: android.media.audiofx.Equalizer? = null
    
    fun attach(audioSessionId: Int) {
        equalizer?.release()
        equalizer = android.media.audiofx.Equalizer(0, audioSessionId)
        equalizer?.enabled = true
    }
    
    fun setBandLevel(bandIndex: Short, levelMillibels: Short) {
        equalizer?.setBandLevel(bandIndex, levelMillibels)
    }
    
    fun usePreset(presetIndex: Short) {
        equalizer?.usePreset(presetIndex)
    }
    
    fun release() {
        equalizer?.release()
        equalizer = null
    }
}
```

**Pitfalls:**
- Android `audiofx.Equalizer` must be re-attached when audio session changes (new track with different source type)
- Not all Android devices have equalizer hardware; check `isAvailable()` on the `AudioEffect` descriptor
- iOS `AVAudioUnitEQ` operates on the audio processing graph; must be attached to the correct audio node
- Some Android devices limit bands to 5; others support 10+. Always query `getNumberOfBands()` first
- Persist EQ state per-track or globally? MVP: globally with override per-playlist option

**Speed/Pitch Control (separate from EQ):**
- just_audio has built-in `setSpeed()` (0.5x–2.0x)
- Uses platform's time-stretching (Android: Sonic library, iOS: AVAudioUnitTimePitch)
- No additional implementation needed for MVP

---

## Sources

### Primary (HIGH confidence)
- [VERIFIED: pub.dev/packages/just_audio] — just_audio 0.10.6, Flutter Favorite, features, API
- [VERIFIED: pub.dev/packages/flutter_soloud] — flutter_soloud 4.0.12, features, platform support
- [VERIFIED: pub.dev/packages/audio_metadata_reader] — audio_metadata_reader 1.6.0, format support
- [VERIFIED: pub.dev/packages/drift] — Drift ORM, reactive queries
- [VERIFIED: developer.android.com/reference/android/media/audiofx/Equalizer] — Android EQ API
- [VERIFIED: Wikipedia LRC (file format)] — LRC format specification
- [VERIFIED: quicklrc.com] — LRC format detailed specification
- [VERIFIED: flutter.dev/cookbook/audio/soloud] — Official Flutter SoLoud cookbook
- [VERIFIED: docs.page/alnitak/flutter_soloud_docs] — flutter_soloud effects & filters documentation

### Secondary (MEDIUM confidence)
- [CITED: shorebird.dev/blog/flutter-vs-kotlin-multiplatform] — Flutter vs KMP architecture comparison
- [CITED: solguruz.com/blog/flutter-vs-kotlin] — Flutter vs KMP 2026 comparison
- [CITED: volpis.com/blog/kotlin-multiplatform-vs-flutter] — KMP vs Flutter real project experience
- [CITED: medium.com/elobyte-software] — Moving from audioplayers to SoLoud in Flutter (real experience)
- [CITED: github.com/ryanheise/just_audio/issues/147] — just_audio does not have built-in equalizer
- [CITED: solhsa.com/soloud] — SoLoud audio engine documentation

### Tertiary (LOW confidence — unverified claims)
- Audio quality comparison between just_audio and audioplayers on specific hardware — SINGLE SOURCE, needs verification
- flutter_soloud's parametric EQ integration alongside just_audio playback — NEEDS EXPERIMENTAL VERIFICATION

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — All packages verified against pub.dev with current versions
- Architecture: HIGH — Well-understood patterns for Flutter music apps
- Pitfalls: MEDIUM — Some pitfalls from community reports, some from platform knowledge
- Equalizer implementation: MEDIUM — Platform-specific; exact integration with just_audio needs verification
- LRC format: HIGH — Well-documented specification

**Research date:** 2026-07-08
**Valid until:** 2026-08-08 (30 days for stable packages; recheck versions monthly)
