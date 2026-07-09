import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/audio/audio_service.dart';
import '../../../core/database/app_database.dart';
import '../../../providers/database_providers.dart';
import '../../../providers/playlist_providers.dart';
import '../../../providers/audio_providers.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/loading_indicator.dart';
import '../../../shared/widgets/song_tile.dart';

/// Shows songs within a single playlist and provides management actions.
class PlaylistDetailView extends ConsumerWidget {
  final String playlistId;

  const PlaylistDetailView({super.key, required this.playlistId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final playlistsAsync = ref.watch(allPlaylistsProvider);
    final songsAsync = ref.watch(playlistSongsProvider(playlistId));

    return playlistsAsync.when(
      loading: () => const Scaffold(body: SongListSkeleton()),
      error: (err, _) => Scaffold(
        appBar: AppBar(title: const Text('Playlist')),
        body: Center(child: Text('Error: $err')),
      ),
      data: (playlists) {
        final playlist = playlists.where((p) => p.id == playlistId).firstOrNull;
        final name = playlist?.name ?? 'Unknown Playlist';

        return Scaffold(
          appBar: AppBar(
            title: Text(name),
            actions: [
              IconButton(
                icon: const Icon(Icons.playlist_add),
                tooltip: 'Add Songs',
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Add songs — coming in Phase 3'),
                    ),
                  );
                },
              ),
              if (playlist != null)
                IconButton(
                  icon: const Icon(Icons.delete_outline),
                  tooltip: 'Delete Playlist',
                  onPressed: () =>
                      _confirmDelete(context, ref, playlist),
                ),
            ],
          ),
          body: songsAsync.when(
            loading: () => const SongListSkeleton(),
            error: (err, _) => Center(child: Text('Error: $err')),
            data: (songs) {
              if (songs.isEmpty) {
                return EmptyState(
                  icon: Icons.playlist_play,
                  title: 'This playlist is empty',
                  subtitle: 'Add songs to get started',
                  actionLabel: 'Add Songs',
                  onAction: () {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Add songs — coming in Phase 3'),
                      ),
                    );
                  },
                );
              }
              return ListView.builder(
                itemCount: songs.length,
                itemBuilder: (context, index) {
                  final song = songs[index];
                  return SongTile(
                    song: song,
                    onTap: () {
                      final service = ref.read(audioServiceProvider);
                      final allSongRefs = songs.map((s) => s.toSongRef()).toList();
                      final tappedIndex = songs.indexOf(song);
                      service.setQueue(allSongRefs, startIndex: tappedIndex);
                      context.go('/player');
                    },
                  );
                },
              );
            },
          ),
        );
      },
    );
  }

  void _confirmDelete(BuildContext context, WidgetRef ref, Playlist playlist) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Delete Playlist'),
        content: Text('Delete "${playlist.name}" and all its songs?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () async {
              await ref.read(playlistDaoProvider).deletePlaylist(playlist.id);
              ref.invalidate(allPlaylistsProvider);
              if (ctx.mounted) Navigator.pop(ctx);
              if (context.mounted) Navigator.pop(context);
            },
            style: TextButton.styleFrom(
              foregroundColor: Theme.of(context).colorScheme.error,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }
}
