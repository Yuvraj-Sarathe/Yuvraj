import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:just_audio/just_audio.dart';
import '../core/audio/audio_service.dart';
import '../core/database/app_database.dart';

/// Reactive Riverpod providers wrapping AudioService state streams.

/// Current playback position in milliseconds.
final playbackPositionProvider = StreamProvider<double>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.positionStream.map((d) => d.inMilliseconds.toDouble());
});

/// Track duration in milliseconds.
final playbackDurationProvider = StreamProvider<double>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.durationStream.map((d) => (d ?? Duration.zero).inMilliseconds.toDouble());
});

/// Whether audio is currently playing.
final isPlayingProvider = StreamProvider<bool>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.playerStateStream.map((state) => state.playing);
});

/// Current playback processing state (idle/loading/ready/completed).
final processingStateProvider = StreamProvider<ProcessingState>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.playerStateStream.map((state) => state.processingState);
});

/// Current song being played (nullable).
final currentSongProvider = Provider<SongRef?>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.currentSong;
});

/// Shuffle mode toggle state.
final isShuffledProvider = Provider<bool>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.isShuffled;
});

/// Repeat mode.
final repeatModeProvider = Provider<RepeatMode>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.repeatMode;
});

/// Volume (0.0–1.0).
final volumeProvider = StreamProvider<double>((ref) {
  final service = ref.watch(audioServiceProvider);
  return service.volumeStream;
});

/// Combined provider for player bar: (currentSong, isPlaying, position, duration).
/// Returns a record for efficient widget rebuilds.
final playerBarStateProvider = Provider<PlayerBarState>((ref) {
  final service = ref.watch(audioServiceProvider);
  return PlayerBarState(
    currentSong: service.currentSong,
    isPlaying: service.player?.playing ?? false,
    position: service.player?.position ?? Duration.zero,
    duration: service.player?.duration ?? Duration.zero,
    isShuffled: service.isShuffled,
    repeatMode: service.repeatMode,
  );
});

/// Data class bundling the state needed by the mini-player bar.
class PlayerBarState {
  final SongRef? currentSong;
  final bool isPlaying;
  final Duration position;
  final Duration duration;
  final bool isShuffled;
  final RepeatMode repeatMode;

  const PlayerBarState({
    this.currentSong,
    required this.isPlaying,
    required this.position,
    required this.duration,
    required this.isShuffled,
    required this.repeatMode,
  });
}

/// Extension on Song to convert to SongRef.
extension SongToSongRef on Song {
  SongRef toSongRef() => SongRef(
        id: id,
        title: title,
        artist: artist,
        album: album,
        durationMs: durationMs,
        filePath: filePath,
        coverArtPath: coverArtPath,
      );
}