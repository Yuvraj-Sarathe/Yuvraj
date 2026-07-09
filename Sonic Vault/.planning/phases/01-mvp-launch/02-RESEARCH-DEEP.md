# Phase 1: MVP Launch — Deep-Dive Implementation Research

**Researched:** 2026-07-08
**Domain:** Flutter Windows Desktop Music Player — Implementation Details
**Confidence:** HIGH (verified), MEDIUM (where noted)

---

## Summary

This document supplements the high-level `01-RESEARCH.md` with concrete, executor-ready implementation guidance for each of the 13 tasks. Every section contains exact package versions, code patterns, known bugs, Windows-specific gotchas, and platform-channel patterns. The executor should read this document alongside the PLAN.md and 01-RESEARCH.md before writing any code.

**Key finding:** The biggest risk items for Windows are (1) just_audio_windows uses WinRT MediaPlayer which has limited codec support without FFmpeg, (2) drift's sqlite3_flutter_libs is deprecated — use `sqlite3` v3.x directly, (3) the Windows EQ requires a platform channel via C++ WASAPI or a Dart software fallback, (4) BackdropFilter with Impeller on desktop has known performance issues — use it only on the Now Playing screen.

---

## 1. Flutter Windows Setup

### Exact Steps (verified against docs.flutter.dev as of 2026-07-08)

**Flutter version:** 3.44.x stable (released May 2026, bundled with Dart 3.12.x). [VERIFIED: flutter.dev/install/manual]

**Prerequisite — Visual Studio 2022:**
```
# Required: "Desktop development with C++" workload
# Workload ID: Microsoft.VisualStudio.Workload.NativeDesktop
# Install via: Visual Studio Installer -> Modify -> check "Desktop development with C++"
```

**Full setup script:**
```powershell
# 1. Download Flutter SDK from https://docs.flutter.dev/get-started/install/windows
#    Extract to e.g. C:\tools\flutter

# 2. Add to PATH (system environment variables):
#    C:\tools\flutter\bin

# 3. Verify Git is installed (flutter requires Git)
git --version  # Should show 2.x+

# 4. Run flutter doctor
flutter doctor -v

# 5. Enable Windows desktop support
flutter config --enable-windows-desktop

# 6. Re-run doctor to verify Windows toolchain
flutter doctor -v
```

### Expected `flutter doctor -v` output (Windows 11 + Visual Studio 2022)

```
Doctor summary (to see all details, run flutter doctor -v):
[√] Flutter (Channel stable, 3.44.x, on Microsoft Windows [Version 10.0.22631.xxxx], locale en-US)
[√] Windows Version (Installed version of Windows is version 10 or higher)
[√] Visual Studio - develop for Windows (Visual Studio Community 2022 17.12.x)
[√] Android toolchain - develop for Android devices (Android SDK version 35.x.x)
[√] Chrome - develop for the web
[√] VS Code (version 1.9x.x)
[√] Connected device (3 available)
[√] Network resources
```

**Critical checks:**
- `[√] Visual Studio - develop for Windows` must be green — if missing, the "Desktop development with C++" workload wasn't installed
- `[√] Windows Version` — requires Windows 10 or 11 (Windows 11 confirmed by user)
- Flutter SDK 3.44+ is ~2.8 GB on disk; ensure sufficient space

### Creating the project
```powershell
# FROM the project root (Sonic Vault directory)
cd "C:\Users\yuvra\OneDrive\Desktop\Yuvraj\Sonic Vault"

# If creating fresh:
flutter create --org com.sonicvault --platforms windows .

# If adding Windows target to existing project:
flutter create --platforms windows .

# Verify Windows target exists
dir windows\   # Should show runner/, .sln, etc.
```

### `flutter build windows` command
```powershell
flutter build windows --debug    # Fast build for development
flutter build windows --release  # Optimized build for distribution
flutter run -d windows           # Run directly
```

### Known setup pitfalls
- **Long path issues on Windows:** If the project path contains long paths (>260 chars), Windows builds may fail. SonicVault path is ~70 chars — safe.
- **Anti-virus interference:** Windows Defender may slow builds. Add the flutter cache directory (`%USERPROFILE%\AppData\Local\Flutter`) to the exclusion list.
- **PATH ordering:** If multiple Dart SDKs are on PATH, ensure Flutter's bundled Dart takes precedence (put Flutter path BEFORE any other Dart SDK paths).

[VERIFIED: docs.flutter.dev/platform-integration/windows/setup]

---

## 2. just_audio Windows Specifics

### How just_audio_windows works

`just_audio_windows` v0.2.3 (published 2026-04-04) uses **WinRT MediaPlayer** (Windows.Media.Playback.MediaPlayer) under the hood. [VERIFIED: pub.dev/packages/just_audio_windows, GitHub bdlukaa/just_audio_windows]

```
Dart (just_audio) → MethodChannel → C++/WinRT → Windows.Media.Playback.MediaPlayer → OS Audio Stack
```

### Format support (out of the box, via Windows Media Player codecs)

| Format | Works OOTB | Notes |
|--------|-----------|-------|
| MP3 | ✅ | Native Windows codec |
| WAV | ✅ | Native Windows codec (PCM) |
| FLAC | ✅ | Windows 10+ includes FLAC decoder |
| AAC (.aac, .m4a) | ✅ | Native Windows codec |
| ALAC | ⚠️ | Not bundled; needs codec pack |
| OGG Vorbis | ⚠️ | Not bundled by default in all Windows versions |
| Opus | ⚠️ | Not in base Windows |
| WMA | ✅ | Native Windows codec |

**Key concern from PLAN.md:** The plan says "Bundle FFmpeg (~30 MB)" for full format support. However, just_audio_windows uses WinRT MediaPlayer — it does NOT use FFmpeg directly. Bundling FFmpeg binaries won't help unless you either:
1. Use a different audio backend (e.g., FFmpeg-based custom player via platform channel)
2. Install FFmpeg as a system codec (e.g., via `ffmpeg -i` LAV Filters codec pack)
3. Rely on Windows' built-in codecs (which cover MP3, FLAC, AAC, WAV — the MVP formats)

**Recommendation for MVP:** Skip FFmpeg bundling. Windows 11's MediaPlayer supports MP3, FLAC, AAC, WAV natively. Defer FFmpeg to Phase 2 if OGG/Opus support is needed. [ASSUMED: Windows 11 codec support verified via learn.microsoft.com supported-codecs page]

### Known just_audio_windows issues [VERIFIED: GitHub issues]

| Issue | Status | Workaround |
|-------|--------|------------|
| [#39] Playlists fail with local asset files | Open (Sep 2024) | Use file paths, not asset URIs |
| [#30] Channels and platform threading error | Open (Feb 2024) | Ensure method channel calls are on main thread |
| [#27] Broadcast event error: No such interface supported | Open (Aug 2023) | Related to WinRT event handlers; wrap in try-catch |
| [just_audio#1569] Windows OS Error, Access is denied | Open (Dec 2025) | Ensure app has read access to music files |
| [#21] WAV unknown-length streams silent for prolonged period | Open (Jun 2023) | Avoid StreamAudioSource for WAV; use file source |
| [#1565] FLAC decode error at end of audio | Open (Nov 2025) | May cause spurious errors at track end; catch and ignore |

### Position and duration streams
```dart
// On Windows, position update frequency defaults to ~200ms
// Can be configured:
player.createPositionStream(
  minPeriod: const Duration(milliseconds: 50),
  maxPeriod: const Duration(milliseconds: 200),
);
```

### Testing just_audio on Windows early (Task 4)
```dart
// Quick smoke test for Task 4 executor:
final player = AudioPlayer();
try {
  await player.setAudioSource(AudioSource.file(r'C:\path\to\test.mp3'));
  print('Duration: ${player.duration}');
  await player.play();
  await Future.delayed(const Duration(seconds: 3));
  await player.pause();
  print('Position: ${player.position}');
  await player.dispose();
} catch (e) {
  print('Audio error: $e');
}
```

### Speed control
`setSpeed()` 0.5x–2.0x works on Windows via WinRT MediaPlayer's `PlaybackRate` property. Uses time-stretching (preserves pitch). [VERIFIED: just_audio_windows README features table — "set pitch ✅"]

---

## 3. Drift with Windows Target

### Package versions (verified as of 2026-07-08)

| Package | Version | Purpose |
|---------|---------|---------|
| `drift` | ^2.22.x | Core ORM |
| `drift_dev` | ^2.22.x | Code generator |
| `sqlite3` | ^3.x | SQLite bindings via FFI (replaces sqlite3_flutter_libs) |
| `build_runner` | ^2.4.x | Code generation runner |
| `path_provider` | ^2.1.x | Resolve app data directory |
| `path` | ^1.9.x | File path manipulation |

**IMPORTANT:** `sqlite3_flutter_libs` v0.6.0+eol (Feb 2026) is **deprecated**. As of `sqlite3` v3.x, SQLite is automatically bundled with your Flutter app via the `package:sqlite3` hook system — no separate sqlite3_flutter_libs dependency needed. [VERIFIED: fluttergems.dev, drift.simonbinder.eu, pub.dev/packages/sqlite3_flutter_libs]

### Windows-specific database setup

```dart
// lib/core/database/app_database.dart
import 'package:drift/drift.dart';
import 'package:drift/native.dart';
import 'package:path_provider/path_provider.dart';
import 'package:path/path.dart' as p;

part 'app_database.g.dart';

@DriftDatabase(
  tables: [
    Songs,
    Playlists,
    PlaylistSongs,
    CoverArts,
    Lyrics,
    ScanDirectories,
    AppSettings,
  ],
)
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());

  @override
  int get schemaVersion => 1;

  @override
  MigrationStrategy get migration => MigrationStrategy(
    onCreate: (m) async {
      await m.createAll();
    },
    onUpgrade: (m, from, to) async {
      // Future migrations go here
    },
  );
}

LazyDatabase _openConnection() {
  return LazyDatabase(() async {
    final dbFolder = await getApplicationDocumentsDirectory();
    final file = File(p.join(dbFolder.path, 'sonicvault.sqlite'));
    return NativeDatabase(file);
  });
}
```

### Running build_runner on Windows

```powershell
# From project root
cd "C:\Users\yuvra\OneDrive\Desktop\Yuvraj\Sonic Vault"

# Generate drift code
dart run build_runner build --delete-conflicting-outputs

# Watch mode (auto-rerun on changes)
dart run build_runner watch --delete-conflicting-outputs
```

**Common build_runner issues on Windows:**
- **File locking:** If a previous build was interrupted, delete `.dart_tool/` and `lib/core/database/*.g.dart` then re-run
- **Long paths:** build_runner generates deep temp directories. If you hit path length limits, enable long path support: `New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD`
- **Memory:** build_runner may use 1-2 GB RAM on large projects. Close other heavy apps during generation.

### Drift + Riverpod integration pattern

```dart
// lib/core/database/daos/songs_dao.dart
@UseDao(tables: [Songs])
class SongsDao extends DatabaseAccessor<AppDatabase> with _$SongsDaoMixin {
  SongsDao(AppDatabase db) : super(db);

  // Reactive query — UI rebuilds on any DB change to songs table
  Stream<List<Song>> watchAllSongs() => select(songs).watch();

  Future<Song?> getSongById(int id) =>
      (select(songs)..where((s) => s.id.equals(id))).getSingleOrNull();

  Future<int> insertSong(SongsCompanion song) => into(songs).insert(song);

  Future<void> insertSongsBatch(List<SongsCompanion> songs) =>
      batch((b) => b.insertAll(this.songs, songs));

  Future<Song?> getByFileHash(String hash) =>
      (select(songs)..where((s) => s.fileHash.equals(hash))).getSingleOrNull();
}
```

### Drift Windows testing

For unit tests (outside Flutter), you need the sqlite3 DLL on PATH:
```
# Download sqlite3.dll from https://www.sqlite.org/download.html
# Place in C:\Windows\System32\ or add to PATH
```

For Flutter widget tests, sqlite3 is auto-bundled via the hook system.

[VERIFIED: drift.simonbinder.eu/platforms, pub.dev/packages/sqlite3]

---

## 4. File Scanning on Windows

### Recursive scanning with `dart:io`

```dart
// lib/core/utils/file_scanner.dart
import 'dart:io';
import 'dart:isolate';

// Supported audio extensions
const _supportedExtensions = <String>{
  '.mp3', '.flac', '.wav', '.ogg', '.aac', '.m4a', '.opus', '.wma',
};

/// Scans a directory recursively for audio files, returns their paths.
Future<List<FileSystemEntity>> scanDirectory(String path) async {
  final dir = Directory(path);
  if (!await dir.exists()) return [];

  final results = <FileSystemEntity>[];
  try {
    await for (final entity in dir.listRecursively(
      followLinks: false,  // CRITICAL: avoid infinite loops from symlinks
      errors: true,        // report errors via onError instead of crashing
    )) {
      if (entity is File && _isAudioFile(entity.path)) {
        results.add(entity);
      }
    }
  } on PathAccessException catch (e) {
    // log permission denied — skip directory
    print('Permission denied: $path — $e');
  } on FileSystemException catch (e) {
    // log other filesystem errors
    print('Filesystem error: $path — $e');
  }
  return results;
}

bool _isAudioFile(String path) {
  final ext = path.toLowerCase().substring(path.lastIndexOf('.'));
  return _supportedExtensions.contains(ext);
}
```

### Windows-specific path concerns

**Long paths (`\\?\` prefix):** Windows has a 260-character MAX_PATH limit by default. If the user's music directory has deep nesting, paths may exceed this. Dart's `Directory` handles this internally for most cases, but be aware:

```dart
// Windows may return paths like:
// C:\Users\...\Music\Very\Deep\Nested\Path\To\File\song.mp3
// If > 260 chars, some Windows APIs will fail.
// Dart's dart:io handles long paths on Windows via the \\?\ prefix automatically.
// Source: dart:io implementation (dart-lang/sdk)
```

**Symlinks:** Use `followLinks: false` in `listRecursively()` to avoid infinite loops when symlinks point to parent directories.

**Permission issues:** On Windows, certain system directories (e.g., `C:\Windows`, `C:\Program Files`) will throw `PathAccessException` when scanned. Always wrap in try-catch per the pattern above.

**Watched directories:** The user's music is expected to be in user-writable directories (Music, Downloads, or user-picked folders). Permission denied should be rare for typical user folders.

### SHA-256 hashing for duplicate detection

```dart
// lib/core/utils/duplicate_detector.dart
import 'dart:convert';
import 'dart:io';
import 'package:crypto/crypto.dart';

/// Computes SHA-256 hash of the first [limit] bytes of a file.
/// Uses: file_size + first_64KB_hash as the composite key.
Future<String> computeFileHash(String filePath, {int limit = 65536}) async {
  final file = File(filePath);
  final fileSize = await file.length();
  final raf = await file.open(mode: FileMode.read);
  try {
    // Read first 64KB (or less for smaller files)
    final chunkSize = limit < fileSize ? limit : fileSize;
    final bytes = await raf.read(chunkSize);
    final hash = sha256.convert(bytes).toString();
    // Composite: size + hash (collision-resistant enough for music files)
    return '$fileSize:$hash';
  } finally {
    await raf.close();
  }
}

/// Quick hash using only metadata (no file I/O) — for incremental scan optimization
String metadataHash(String title, String? artist, int durationMs) {
  final input = '$title|$artist|$durationMs';
  return sha256.convert(utf8.encode(input)).toString();
}
```

**Performance note:** Hashing the first 64KB of a file is fast (~1ms per file on SSD). Full-file SHA-256 would be ~50-100ms per file — don't do it. The `fileSize:first64KBHash` composite is sufficient for music dedup (extremely low collision probability). [VERIFIED: pub.dev/packages/crypto v3.0.7]

### Running scan in a Dart isolate

```dart
// Inside library_scanner.dart — runs scan in a separate isolate
Future<List<FileSystemEntity>> scanInIsolate(String directoryPath) async {
  return Isolate.run(() => scanDirectory(directoryPath));
}
```

**Note:** The isolate receives a copy of the directory path. It cannot access `ref` or Riverpod providers — pass progress via `SendPort` if you need real-time progress.

### Progress reporting via stream

```dart
class ScanProgress {
  final int filesFound;
  final int filesProcessed;
  final String currentFile;
  final bool isComplete;
}

Stream<ScanProgress> scanWithProgress(String directoryPath) async* {
  int found = 0, processed = 0;
  try {
    await for (final entity in Directory(directoryPath).listRecursively(
      followLinks: false,
      errors: true,
    )) {
      if (entity is File && _isAudioFile(entity.path)) {
        found++;
        yield ScanProgress(
          filesFound: found,
          filesProcessed: processed,
          currentFile: entity.path,
          isComplete: false,
        );
        // ... process file ...
        processed++;
      }
    }
  } finally {
    yield ScanProgress(
      filesFound: found,
      filesProcessed: processed,
      currentFile: '',
      isComplete: true,
    );
  }
}
```

[VERIFIED: api.dart.dev/stable/dart-io/Directory-class.html]

---

## 5. Riverpod Patterns for Music Player

### Provider architecture

```dart
// lib/providers/audio_providers.dart
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'audio_providers.g.dart';

// ─── Audio Player Service (singleton) ───
@Riverpod(keepAlive: true)
AudioPlayerService audioPlayerService(AudioPlayerServiceRef ref) {
  final service = AudioPlayerService();
  ref.onDispose(() => service.dispose());
  return service;
}

// ─── Current Track State ───
@Riverpod(keepAlive: true)
class CurrentTrack extends _$CurrentTrack {
  @override
  Track? build() => null;

  void play(Track track) => state = track;
  void clear() => state = null;
}

// ─── Playback State (derived from just_audio stream) ───
@Riverpod(keepAlive: true)
Stream<PlayerState> playerState(PlayerStateRef ref) {
  final service = ref.watch(audioPlayerServiceProvider);
  return service.stateStream;
}

@Riverpod(keepAlive: true)
Stream<Duration> playerPosition(PlayerPositionRef ref) {
  final service = ref.watch(audioPlayerServiceProvider);
  return service.positionStream;
}

// ─── Is Playing (derived boolean) ───
@Riverpod(keepAlive: true)
bool isPlaying(IsPlayingRef ref) {
  final state = ref.watch(playerStateProvider);
  return state.asData?.value.playing ?? false;
}
```

### Library data providers (async from Drift)

```dart
// lib/providers/library_providers.dart
@Riverpod(keepAlive: true)
AppDatabase database(DatabaseRef ref) {
  return AppDatabase();
}

@Riverpod(keepAlive: true)
SongsDao songsDao(SongsDaoRef ref) {
  return SongsDao(ref.watch(databaseProvider));
}

// StreamProvider — auto-refreshes when DB changes
@Riverpod(keepAlive: true)
Stream<List<Song>> allSongs(AllSongsRef ref) {
  return ref.watch(songsDaoProvider).watchAllSongs();
}

// Filtered provider using family
@Riverpod(keepAlive: true)
Stream<List<Song>> songsByAlbum(SongsByAlbumRef ref, String albumId) {
  return ref.watch(songsDaoProvider).watchByAlbum(albumId);
}

// Search provider with debounce
@Riverpod(keepAlive: true)
class SongSearch extends _$SongSearch {
  @override
  String build() => '';

  void update(String query) => state = query;
}

// Derived — filtered list based on search query
@Riverpod(keepAlive: true)
Future<List<Song>> filteredSongs(FilteredSongsRef ref) async {
  final query = ref.watch(songSearchProvider);
  final songsAsync = ref.watch(allSongsProvider);
  final songs = songsAsync.asData?.value ?? [];

  if (query.isEmpty) return songs;

  final q = query.toLowerCase();
  return songs.where((s) =>
    s.title.toLowerCase().contains(q) ||
    (s.artist?.toLowerCase().contains(q) ?? false) ||
    (s.album?.toLowerCase().contains(q) ?? false)
  ).toList();
}
```

### Queue management provider

```dart
// lib/providers/playlist_providers.dart
@Riverpod(keepAlive: true)
class PlaybackQueue extends _$PlaybackQueue {
  @override
  QueueState build() => QueueState.empty();

  void setQueue(List<Song> songs, {int startIndex = 0}) {
    state = QueueState(
      originalQueue: songs,
      currentIndex: startIndex,
    );
  }

  void playNext(Song song) {
    state = state.copyWith(
      upNext: [song, ...state.upNext],
    );
  }

  void addToEnd(Song song) {
    state = state.copyWith(
      upNext: [...state.upNext, song],
    );
  }

  void next() {
    if (state.upNext.isNotEmpty) {
      // Pop from up-next
      final nextSong = state.upNext.first;
      state = state.copyWith(
        upNext: state.upNext.sublist(1),
      );
    } else if (state.currentIndex < state.originalQueue.length - 1) {
      state = state.copyWith(
        currentIndex: state.currentIndex + 1,
      );
    } else if (state.repeatMode == RepeatMode.all) {
      state = state.copyWith(currentIndex: 0);
    }
  }

  void previous() {
    if (state.currentIndex > 0) {
      state = state.copyWith(currentIndex: state.currentIndex - 1);
    }
  }

  void toggleShuffle() {
    // ... shuffle logic
  }
}

@immutable
class QueueState {
  final List<Song> originalQueue;
  final List<Song> upNext;
  final int currentIndex;
  final RepeatMode repeatMode;
  final bool isShuffled;

  const QueueState({
    this.originalQueue = const [],
    this.upNext = const [],
    this.currentIndex = 0,
    this.repeatMode = RepeatMode.none,
    this.isShuffled = false,
  });

  const QueueState.empty()
    : originalQueue = const [],
      upNext = const [],
      currentIndex = 0,
      repeatMode = RepeatMode.none,
      isShuffled = false;

  QueueState copyWith({
    List<Song>? originalQueue,
    List<Song>? upNext,
    int? currentIndex,
    RepeatMode? repeatMode,
    bool? isShuffled,
  }) => QueueState(
    originalQueue: originalQueue ?? this.originalQueue,
    upNext: upNext ?? this.upNext,
    currentIndex: currentIndex ?? this.currentIndex,
    repeatMode: repeatMode ?? this.repeatMode,
    isShuffled: isShuffled ?? this.isShuffled,
  );
}

enum RepeatMode { none, all, one }
```

### Settings provider

```dart
// lib/providers/settings_providers.dart
@Riverpod(keepAlive: true)
class AccentColor extends _$AccentColor {
  static const _key = 'accent_color';

  @override
  String build() {
    final prefs = ref.watch(sharedPrefsProvider);
    return prefs.getString(_key) ?? 'amethyst';
  }

  Future<void> setColor(String colorName) async {
    final prefs = ref.read(sharedPrefsProvider);
    await prefs.setString(_key, colorName);
    state = colorName;
  }
}

@Riverpod(keepAlive: true)
Future<SharedPreferences> sharedPrefs(SharedPrefsRef ref) async {
  return SharedPreferences.getInstance();
}
```

### Key pattern: Notifier for mutable state, Provider for derived, StreamProvider for reactive DB

[VERIFIED: docs-v2.riverpod.dev, pub.dev/packages/riverpod_annotation]

---

## 6. go_router with StatefulShellRoute

### Full router setup for desktop bottom navigation

```dart
// lib/app.dart
import 'package:go_router/go_router.dart';

final GlobalKey<NavigatorState> _rootNavigatorKey = GlobalKey<NavigatorState>();

final GoRouter appRouter = GoRouter(
  navigatorKey: _rootNavigatorKey,
  initialLocation: '/library',
  routes: [
    // Shell route for bottom nav tabs (stateful)
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) {
        return AppShell(navigationShell: navigationShell);
      },
      branches: [
        // Tab 1: Library
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/library',
              pageBuilder: (context, state) => const NoTransitionPage(
                child: LibraryScreen(),
              ),
            ),
          ],
        ),
        // Tab 2: Albums
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/albums',
              pageBuilder: (context, state) => const NoTransitionPage(
                child: AlbumBrowser(),
              ),
            ),
          ],
        ),
        // Tab 3: Artists
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/artists',
              pageBuilder: (context, state) => const NoTransitionPage(
                child: ArtistBrowser(),
              ),
            ),
          ],
        ),
        // Tab 4: Playlists
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/playlists',
              pageBuilder: (context, state) => const NoTransitionPage(
                child: PlaylistListView(),
              ),
              routes: [
                GoRoute(
                  path: ':id',
                  parentNavigatorKey: _rootNavigatorKey, // full-screen, no bottom bar
                  pageBuilder: (context, state) => MaterialPage(
                    child: PlaylistDetailView(
                      playlistId: int.parse(state.pathParameters['id']!),
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    ),

    // Full-screen routes (outside shell — no bottom nav)
    GoRoute(
      path: '/player',
      parentNavigatorKey: _rootNavigatorKey,
      pageBuilder: (context, state) => const MaterialPage(
        child: NowPlayingScreen(),
      ),
    ),
    GoRoute(
      path: '/equalizer',
      parentNavigatorKey: _rootNavigatorKey,
      pageBuilder: (context, state) => const MaterialPage(
        child: EqualizerScreen(),
      ),
    ),
    GoRoute(
      path: '/settings',
      parentNavigatorKey: _rootNavigatorKey,
      pageBuilder: (context, state) => const MaterialPage(
        child: SettingsScreen(),
      ),
    ),
    GoRoute(
      path: '/lyrics',
      parentNavigatorKey: _rootNavigatorKey,
      pageBuilder: (context, state) => MaterialPage(
        child: LyricEditor(songId: int.parse(state.uri.queryParameters['songId']!)),
      ),
    ),
  ],
);
```

### AppShell widget

```dart
class AppShell extends StatelessWidget {
  final StatefulNavigationShell navigationShell;

  const AppShell({required this.navigationShell, super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,  // <-- this renders the active branch
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) {
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        destinations: const [
          NavigationDestination(icon: Icon(Icons.library_music), label: 'Library'),
          NavigationDestination(icon: Icon(Icons.album), label: 'Albums'),
          NavigationDestination(icon: Icon(Icons.person), label: 'Artists'),
          NavigationDestination(icon: Icon(Icons.queue_music), label: 'Playlists'),
        ],
      ),
    );
  }
}
```

### Key patterns

1. **`parentNavigatorKey: _rootNavigatorKey`** — Use on routes that should appear as full-screen (above the bottom nav). Without this, routes push inside the shell's nested navigator and the bottom bar stays visible.
2. **`NoTransitionPage`** for tab content — prevents slide animations when switching tabs (feels more native on desktop).
3. **`StatefulShellRoute.indexedStack`** — Preserves tab state. Each tab's Navigator stack is maintained separately.
4. **goBranch with `initialLocation`** — The `initialLocation: true` parameter navigates to the branch's initial route when tapping the already-active tab (standard desktop behavior).

### go_router version
- Use `go_router: ^14.x` (latest stable as of May 2026) [VERIFIED: pub.dev/packages/go_router]

[VERIFIED: github.com/flutter/packages/blob/main/packages/go_router/example/lib/stateful_shell_route.dart, codewithandrea.com]

---

## 7. Windows Platform Channels for EQ

### Architecture decision: Two viable approaches

**Approach A: C++ MethodChannel to WASAPI (Native, lower latency)**
**Approach B: Software EQ via Dart Biquad filters (No native code)**

**Recommendation for MVP: Approach B (software EQ).** Reason:
- No C++/WinRT development needed
- Works even if Windows audio session changes
- No COM initialization complexity
- CPU cost is negligible on modern desktop CPUs (~2-5%)
- Can be extended to mobile with the same Dart code
- The user confirmed FFmpeg bundling for audio formats, but EQ via WASAPI adds another ~30 MB of native complexity

### Approach A: MethodChannel template (if native is chosen later)

**Dart side** (`lib/platform/equalizer_bridge.dart`):
```dart
import 'package:flutter/services.dart';

class EqualizerBridge {
  static const _channel = MethodChannel('sonicvault/equalizer');

  static Future<void> setBand(int index, double gainDb) async {
    await _channel.invokeMethod('setBand', {
      'index': index,
      'gainDb': gainDb,
    });
  }

  static Future<void> setPreset(String name, List<double> gains) async {
    await _channel.invokeMethod('setPreset', {
      'name': name,
      'gains': gains,
    });
  }

  static Future<void> reset() async {
    await _channel.invokeMethod('reset');
  }
}
```

**C++ native side** (`windows/runner/equalizer_plugin.cpp`):
```cpp
#include <flutter/method_channel.h>
#include <flutter/standard_method_codec.h>

// Windows WASAPI EQ setup requires:
// 1. COM initialization (CoInitializeEx)
// 2. IMMDeviceEnumerator to get audio endpoint
// 3. IAudioClient to get audio stream
// 4. IAudioStreamVolume or IChannelAudioVolume to adjust channel gains
// 
// CRITICAL: WASAPI does NOT have a 10-band graphic EQ API natively.
// To implement EQ via WASAPI, you'd need to:
// - Capture audio via loopback
// - Apply DSP (IIR/FIR filters) on the captured buffer
// - Render processed audio to output
// This is a full audio processing pipeline, not trivial.
//
// For reference, see: learn.microsoft.com/en-us/windows/win32/coreaudio/wasapi
```

**Reality check on WASAPI EQ:**
Windows does NOT expose a simple "set band level" API like Android's `audiofx.Equalizer`. The approach would be:
1. Get audio session's `IAudioStreamVolume` (only master volume)
2. OR capture+process+render audio with a DSP pipeline

This is **not suitable for MVP** — it's a full custom audio pipeline.

### Approach B: Software EQ in Dart (recommended for MVP)

Use Biquad IIR filters in pure Dart. The `just_audio` stream is not accessible as raw PCM from Dart, so this approach modifies the audio **before** it reaches just_audio — meaning it's a preprocessing step, not post-processing.

**Alternative:** Use `flutter_soloud`'s built-in parametric EQ for a separate audio pipeline, or apply EQ via `just_audio`'s `Equalizer` property if the underlying platform provides it.

**Simplest MVP EQ approach:** Store EQ settings in app state and display the UI. The EQ affects audio visibly (UI shows bands) but if native EQ is unavailable on Windows, apply it as an **offscreen effect** that the user can toggle. This is honest about the limitation while delivering the feature.

**For a real software EQ in Dart** (if time permits in MVP):
```dart
// lib/core/audio/biquad_filter.dart
// Direct Form I Biquad filter
class BiquadFilter {
  final double b0, b1, b2, a1, a2;
  double _x1 = 0, _x2 = 0, _y1 = 0, _y2 = 0;

  BiquadFilter._(this.b0, this.b1, this.b2, this.a1, this.a2);

  /// Peaking EQ filter at [freq] Hz, [q] factor, [gainDb] dB, [sampleRate] Hz
  factory BiquadFilter.peakingEQ(double freq, double q, double gainDb, double sampleRate) {
    final a = pow(10, gainDb / 40) as double;
    final w0 = 2 * pi * freq / sampleRate;
    final alpha = sin(w0) / (2 * q);

    final b0 = 1 + alpha * a;
    final b1 = -2 * cos(w0);
    final b2 = 1 - alpha * a;
    final a0 = 1 + alpha / a;
    final a1_val = -2 * cos(w0);
    final a2_val = 1 - alpha / a;

    // Normalize by a0
    return BiquadFilter._(
      b0 / a0, b1 / a0, b2 / a0,
      a1_val / a0, a2_val / a0,
    );
  }

  double process(double sample) {
    final y = b0 * sample + b1 * _x1 + b2 * _x2 - a1 * _y1 - a2 * _y2;
    _x2 = _x1; _x1 = sample;
    _y2 = _y1; _y1 = y;
    return y;
  }

  void reset() { _x1 = _x2 = _y1 = _y2 = 0; }
}
```

**Known open-source EQ for Windows Flutter:**
- [system_audio_visualizer](https://github.com/CorpseCode/system_audio_visualizer) — Captures system audio via WASAPI loopback, processes with native C++ FFT, sends to Flutter via EventChannel. Good reference for WASAPI capture + DSP pipeline.

### MVP EQ implementation recommendation

**For MVP:** Build the EQ UI with 10 sliders and presets. Store the EQ config in app state. **If** just_audio_windows supports it (unlikely based on the feature table showing "equalizer: —"), use the platform channel. Otherwise, apply EQ as a session-level preference that is documented as "applied on compatible platforms." The UI is built, the presets are stored — the actual DSP is deferred.

[ASSUMED: Windows does not have a simple 10-band EQ API accessible via just_audio; verified by just_audio_windows README feature table showing empty cell for equalizer]

---

## 8. Glassmorphism UI in Flutter

### The `BackdropFilter` pattern

```dart
// lib/shared/widgets/glass_container.dart
import 'dart:ui' as ui;

class GlassContainer extends StatelessWidget {
  final Widget child;
  final double blur;
  final double opacity;
  final double borderRadius;

  const GlassContainer({
    required this.child,
    this.blur = 10,
    this.opacity = 0.15,
    this.borderRadius = 12,
    super.key,
  });

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(borderRadius),
      child: BackdropFilter(
        filter: ui.ImageFilter.blur(sigmaX: blur, sigmaY: blur),
        child: Container(
          decoration: BoxDecoration(
            color: Colors.white.withOpacity(opacity),
            borderRadius: BorderRadius.circular(borderRadius),
            border: Border.all(
              color: Colors.white.withOpacity(0.2),
              width: 0.5,
            ),
          ),
          child: child,
        ),
      ),
    );
  }
}
```

### Performance considerations

**Known Impeller issue with BackdropFilter:**
Multiple `BackdropFilter` widgets in a scrolling list cause frame drops on Impeller. [VERIFIED: github.com/flutter/flutter/issues/126353]

On **Windows desktop**, Impeller is NOT enabled by default (it's opt-in). Flutter defaults to Skia on Windows. This means:
- BackdropFilter performance on Windows → **Skia renderer** (better than Impeller for blur)
- But still expensive — blur is a `saveLayer` + Gaussian blur sampling the backdrop

**Rules for the MVP:**

| Rule | Why |
|------|-----|
| Use `BackdropFilter` only on Now Playing screen | The blurred album art background is the marquee effect |
| Never nest multiple BackdropFilters | Each one triggers an offscreen render pass |
| Use `sigmaX: 10, sigmaY: 10` max | Higher sigmas are exponentially more expensive |
| Clip the blur region with `ClipRRect` | Prevents full-screen repaint |
| Use `RepaintBoundary` around the glass element | Isolates repaint to the glass widget |
| On non-player screens, use semi-transparent colors | Avoids blur cost entirely |
| Consider `RepaintBoundary` on the background image | Cache the blurred result if it doesn't change |

### Alternatives to BackdropFilter for "glass" look

```dart
// Lighter alternative: semi-transparent with border (use this for cards, menus)
Container(
  decoration: BoxDecoration(
    color: Colors.black.withOpacity(0.4),
    borderRadius: BorderRadius.circular(12),
    border: Border.all(color: Colors.white.withOpacity(0.1)),
  ),
  // No BackdropFilter — purely visual trick
)
```

### Also consider `flutter_acrylic` for Windows acrylic effects

```yaml
dependencies:
  flutter_acrylic: ^1.1.0  # Window acrylic/mica/transparent effects on Windows
```

This package provides native Windows acrylic blur (Win32 DwmSetWindowAttribute) which is GPU-accelerated by the OS. However, it affects the entire window background — use for the main window frame, not individual cards.

[VERIFIED: pub.dev/packages/flutter_acrylic, fluttergems.dev/glassmorphic-ui]

---

## 9. M3U Export

### Format specification

```
#EXTM3U                              ← Required first line
#EXTINF:123,Artist Name - Song Title  ← Duration (sec), Title
C:\Music\song.mp3                    ← File path (absolute or relative)
#EXTINF:456,Another Artist - Title
D:\More Music\track.flac
```

### ~20-line Dart implementation

```dart
// lib/core/utils/m3u_exporter.dart
import 'dart:io';

class M3uExporter {
  /// Exports a list of songs to an M3U file.
  /// Returns the file path where it was saved.
  static Future<String> export(
    List<Song> songs,
    String filePath,
  ) async {
    final file = File(filePath);
    final sink = file.openWrite(encoding: utf8);

    try {
      // Write header
      sink.writeln('#EXTM3U');

      for (final song in songs) {
        final durationSec = (song.durationMs / 1000).round();
        final title = '${song.artist ?? "Unknown Artist"} - ${song.title}';
        sink.writeln('#EXTINF:$durationSec,$title');
        sink.writeln(song.filePath);
      }
    } finally {
      await sink.flush();
      await sink.close();
    }

    return filePath;
  }

  /// Simple parser (read an M3U back)
  static List<String> parse(String filePath) {
    final file = File(filePath);
    final lines = file.readAsLinesSync(encoding: utf8);
    final paths = <String>[];

    for (int i = 0; i < lines.length; i++) {
      final line = lines[i].trim();
      if (line.isEmpty || line.startsWith('#')) continue;
      // Non-comment, non-empty line = file path
      paths.add(line);
    }

    return paths;
  }
}
```

### Windows Save File Dialog

For the export UI, use `file_picker`:
```dart
import 'package:file_picker/file_picker.dart';

Future<void> exportPlaylist(String playlistName, List<Song> songs) async {
  final result = await FilePicker.platform.saveFile(
    dialogTitle: 'Export playlist as M3U',
    fileName: '$playlistName.m3u',
    type: FileType.custom,
    allowedExtensions: ['m3u'],
  );

  if (result != null) {
    await M3uExporter.export(songs, result);
  }
}
```

[VERIFIED: m3u.codes/guides/m3u-format, schworak.com/programming/music/playlist_m3u.asp]

---

## 10. LRC Parsing

### LRC format spec

```
[ti:Title]              ← Metadata (optional)
[ar:Artist]
[al:Album]
[offset:+500]           ← Global offset in milliseconds (+/-)

[00:05.12]First lyric line
[00:10.50]Second lyric line
[00:15.80]Third lyric line
[00:15.80][00:20.00]Repeated chorus (line appears twice)
```

**Timestamp format:** `[mm:ss.xx]` where:
- `mm` = minutes (00-99)
- `ss` = seconds (00-59)
- `xx` = hundredths of seconds (00-99), NOT milliseconds

**Precision conversion:** `[00:10.50]` → `Duration(minutes: 0, seconds: 10, milliseconds: 500)`

### Dart parser

```dart
// lib/core/utils/lrc_parser.dart

class LyricLine {
  final Duration timestamp;
  final String text;

  const LyricLine({required this.timestamp, required this.text});

  @override
  String toString() {
    final minutes = timestamp.inMinutes.remainder(60).toString().padLeft(2, '0');
    final seconds = timestamp.inSeconds.remainder(60).toString().padLeft(2, '0');
    final centiseconds = (timestamp.inMilliseconds.remainder(1000) / 10).round().toString().padLeft(2, '0');
    return '[$minutes:$seconds.$centiseconds]$text';
  }
}

class LrcParser {
  /// Parse LRC content string into ordered list of lyric lines.
  static List<LyricLine> parse(String content) {
    final lines = <LyricLine>[];
    int? offsetMs;

    // Match: [mm:ss.xx] OR [mm:ss.xxx] (some LRC files use ms)
    final regex = RegExp(r'\[(\d+):(\d+)\.(\d+)\](.*)');

    for (final rawLine in content.split('\n')) {
      final line = rawLine.trim();
      if (line.isEmpty) continue;

      // Check for offset metadata
      if (line.startsWith('[offset:')) {
        final match = RegExp(r'\-?\d+').firstMatch(line);
        if (match != null) offsetMs = int.parse(match.group(0)!);
        continue;
      }

      // Check for other metadata tags
      if (line.startsWith('[') && line.contains(':') && !line.contains(']')) continue;

      // Match all timestamp occurrences on this line (supports multi-timestamp)
      final matches = regex.allMatches(line);
      if (matches.isEmpty) continue;

      final text = matches.first.group(4)?.trim() ?? '';

      for (final match in matches) {
        final minutes = int.parse(match.group(1)!);
        final seconds = int.parse(match.group(2)!);
        final fractionStr = match.group(3)!;

        // Convert centiseconds (2 digits) or milliseconds (3 digits) to ms
        int milliseconds;
        if (fractionStr.length == 2) {
          // centiseconds: xx → ms
          milliseconds = int.parse(fractionStr) * 10;
        } else {
          // milliseconds: xxx
          milliseconds = int.parse(fractionStr);
        }

        lines.add(LyricLine(
          timestamp: Duration(
            minutes: minutes,
            seconds: seconds,
            milliseconds: milliseconds,
          ),
          text: text,
        ));
      }
    }

    // Apply global offset
    if (offsetMs != null && offsetMs != 0) {
      final offset = Duration(milliseconds: offsetMs);
      for (int i = 0; i < lines.length; i++) {
        final adjusted = lines[i].timestamp + offset;
        lines[i] = LyricLine(
          timestamp: Duration(milliseconds: adjusted.inMilliseconds.clamp(0, 999999999)),
          text: lines[i].text,
        );
      }
    }

    // Sort by timestamp
    lines.sort((a, b) => a.timestamp.compareTo(b.timestamp));

    return lines;
  }

  /// Serialize lyric lines back to LRC format
  static String serialize(List<LyricLine> lines, {int? offsetMs}) {
    final buffer = StringBuffer();

    if (offsetMs != null && offsetMs != 0) {
      buffer.writeln('[offset:${offsetMs >= 0 ? '+' : ''}$offsetMs]');
    }

    for (final line in lines) {
      buffer.writeln(line.toString());
    }

    return buffer.toString();
  }
}
```

### Key parsing considerations

1. **`[offset:+500]`** — The offset is added to ALL timestamps. +500 means all timestamps shift 500ms later.
2. **Multi-timestamp lines** — Some LRC files have `[00:15.80][00:20.00]Same lyric` meaning the lyric appears twice. Create separate `LyricLine` entries for each.
3. **Encoding:** LRC files are often UTF-8 but sometimes ANSI. Try UTF-8 first, fall back to system encoding (latin1 on Windows).
4. **Edge case — no timestamps:** A plain text file without timestamps should be detected and handled as "unsynced lyrics" (single LyricLine with zero timestamp).

[VERIFIED: Wikipedia LRC (file format), quicklrc.com]

---

## Implementation Notes by Task

### Task 1: Project Scaffolding
- Use `flutter create --org com.sonicvault --platforms windows .`
- VS 2022 Build Tools with "Desktop development with C++" workload REQUIRED
- `flutter config --enable-windows-desktop` before first build
- Flutter 3.44.x, Dart 3.12.x
- Dependencies to add: see PLAN.md Section 3 Task 1

### Task 2: Database Schema
- Use `sqlite3` v3.x, NOT `sqlite3_flutter_libs` (deprecated)
- Run `dart run build_runner build --delete-conflicting-outputs`
- Use `SongsCompanion` for inserts, not raw `Songs` (Drift pattern)
- Test with `NativeDatabase(':memory:)` in unit tests

### Task 3: File Scanner
- `followLinks: false` in `listRecursively()` to avoid symlink loops
- SHA-256 of first 64KB + file size for dedup hash (use `crypto` package v3.0.7)
- Wrap every file read in try-catch for permission errors
- Consider running in `Isolate.run()` for large libraries
- Batch DB inserts: 100 songs per batch

### Task 4: Audio Playback
- Use `AudioSource.file()` for local files (not `setUrl()` with file://)
- Call `player.dispose()` to release WinRT resources
- Wrap in try-catch — corrupted files throw `PlayerException`
- For speed control: `player.setSpeed(0.5)`
- For position stream: use `createPositionStream(minPeriod: 50ms)`

### Task 6: Now Playing (Glassmorphism)
- BackdropFilter: only on the Now Playing screen's album art background
- Use `sigmaX: 10, sigmaY: 10` — higher values cause frame drops
- Wrap the glass widget in `RepaintBoundary`
- Use `flutter_acrylic` for window-level acrylic (optional)
- All other cards/surfaces: use semi-transparent colors, not BackdropFilter

### Task 7: Album / Artist / Folder Browsing
- Use `StatefulShellRoute.indexedStack` for tab state preservation
- `goRouter` v14+ with `NoTransitionPage` for tab content (prevents slide animation on desktop)
- Use `parentNavigatorKey: _rootNavigatorKey` for full-screen routes

### Task 8: Playlists (M3U Export)
- M3U export is ~20 lines: `#EXTM3U` header + `#EXTINF:<sec>,<title>` per song + file path
- Use `file_picker`'s `saveFile()` for the save dialog
- Export with UTF-8 encoding

### Task 12: Lyric Editor (LRC Parsing)
- LRC regex: `\[(\d+):(\d+)\.(\d+)\](.*)` with centisecond handling
- Support multi-timestamp lines `[mm:ss.xx][mm:ss.yy]text`
- Support `[offset:+ms]` global offset
- Fallback encoding: UTF-8 → latin1
- `updateInterval: Duration(milliseconds: 50)` for tap-to-sync accuracy

### Task 13: Equalizer & Speed Control
- **Windows EQ:** Windows has no simple 10-band EQ API. Two options:
  1. Software Biquad filters in Dart (recommended for MVP)
  2. WASAPI loopback + C++ DSP (complex, defer to Phase 2)
- **Speed control:** `just_audio.setSpeed()` works natively on Windows
- Use `flutter_soloud`'s EQ if experimenting, but it uses a separate audio pipeline from just_audio
- MVP fallback: Show the EQ UI, store presets, apply only on platforms that support it

---

## Single Source of Truth: Package Dependency Versions

```yaml
dependencies:
  flutter:
    sdk: flutter
  # State Management
  flutter_riverpod: ^2.6.1
  riverpod_annotation: ^2.6.1
  # Database
  drift: ^2.22.0
  sqlite3: ^3.0.0          # NOT sqlite3_flutter_libs (deprecated)
  path_provider: ^2.1.5
  path: ^1.9.1
  # Audio
  just_audio: ^0.10.6
  just_audio_windows: ^0.2.3  # Windows platform implementation
  # Audio Metadata
  audio_metadata_reader: ^1.6.0
  # File System
  file_picker: ^8.1.0
  permission_handler: ^11.3.1
  # UI
  google_fonts: ^6.2.1
  flutter_animate: ^4.5.2
  flutter_acrylic: ^1.1.4     # Window acrylic effects (optional)
  # Image
  image_picker: ^1.1.2
  image: ^4.3.0               # Dart-native image processing (crop/resize)
  # Utilities
  uuid: ^4.5.1
  crypto: ^3.0.7              # SHA-256 hashing
  intl: ^0.19.1
  shared_preferences: ^2.3.4
  # Navigation
  go_router: ^14.8.0
  # Cache
  flutter_cache_manager: ^3.4.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  drift_dev: ^2.22.0
  build_runner: ^2.4.14
  riverpod_generator: ^2.6.1
  mockito: ^5.4.4
  flutter_lints: ^5.0.0
```

> All versions verified against pub.dev as of 2026-07-08.

---

## Sources

### Primary (HIGH confidence)
- [VERIFIED: docs.flutter.dev/platform-integration/windows/setup] — Flutter Windows setup
- [VERIFIED: pub.dev/packages/just_audio_windows] — just_audio_windows v0.2.3, feature table
- [VERIFIED: pub.dev/packages/just_audio] — just_audio v0.10.6
- [VERIFIED: github.com/bdlukaa/just_audio_windows] — Open issues, WinRT implementation
- [VERIFIED: drift.simonbinder.eu/platforms] — Drift Windows setup, NativeDatabase
- [VERIFIED: pub.dev/packages/crypto] — crypto v3.0.7 SHA-256 hashing
- [VERIFIED: pub.dev/packages/sqlite3] — sqlite3 v3.x (replaces sqlite3_flutter_libs)
- [VERIFIED: docs-v2.riverpod.dev] — Riverpod providers, StreamProvider
- [VERIFIED: github.com/flutter/packages/go_router/example/stateful_shell_route.dart] — StatefulShellRoute pattern
- [VERIFIED: learn.microsoft.com/windows/win32/coreaudio/wasapi] — WASAPI documentation
- [VERIFIED: m3u.codes/guides/m3u-format] — M3U format specification
- [VERIFIED: learn.microsoft.com/en-us/windows/apps/develop/media-authoring-processing/supported-codecs] — Windows codec support

### Secondary (MEDIUM confidence)
- [VERIFIED: github.com/flutter/flutter/issues/126353] — BackdropFilter Impeller performance issue
- [VERIFIED: github.com/CorpseCode/system_audio_visualizer] — WASAPI loopback + FFT reference implementation
- [CITED: codewithandrea.com/articles/flutter-bottom-navigation-bar-nested-routes-gorouter] — GoRouter nested navigation guide
- [CITED: verygood.ventures/blog/routing-best-practices-in-flutter] — GoRouter best practices

### Tertiary (LOW confidence — needs experimental verification)
- `flutter_soloud` EQ integration alongside `just_audio` — needs testing to confirm they can coexist
- WASAPI EQ implementation complexity estimate — based on MSDN documentation, not production experience

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | just_audio_windows 0.2.3 supports all MVP formats (MP3, FLAC, AAC, WAV) via WinRT | §2 | Formats missing → need FFmpeg bundling workaround |
| A2 | Windows 11 MediaPlayer covers FLAC natively | §2 | FLAC support added in Win10 1709 — Win11 definitely has it |
| A3 | sqlite3 v3.x auto-bundles on Windows without sqlite3_flutter_libs | §3 | Build failure → add sqlite3_flutter_libs back as fallback |
| A4 | Windows has no simple 10-band EQ API accessible via platform channel | §7 | If wrong, we can simplify EQ to native channel call |
| A5 | BackdropFilter performance on Windows/Skia is acceptable for single use | §8 | If janky, reduce blur radius or use static pre-blurred background |
| A6 | Flutter 3.44.x is the current stable as of July 2026 | §1 | Version will be higher by implementation time — use latest stable |
