import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:file_picker/file_picker.dart';
import 'package:go_router/go_router.dart';
import '../../../core/audio/audio_service.dart';
import '../../../core/database/app_database.dart';
import '../../../providers/song_providers.dart';
import '../../../providers/library_providers.dart';
import '../../../providers/audio_providers.dart';
import '../../../shared/widgets/empty_state.dart';
import '../../../shared/widgets/loading_indicator.dart';
import '../../../shared/widgets/song_tile.dart';

/// Sort options for the library song list.
enum SongSort { title, artist, dateAdded, duration }

/// Library view showing all scanned songs with scan, search, and sort.
class LibraryView extends ConsumerWidget {
  const LibraryView({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final songsAsync = ref.watch(allSongsProvider);
    final scanState = ref.watch(libraryScanProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Library'),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search or show inline search
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Search coming soon')),
              );
            },
            tooltip: 'Search',
          ),
          IconButton(
            icon: const Icon(Icons.sort),
            onPressed: () => _showSortSheet(context, ref),
            tooltip: 'Sort',
          ),
        ],
      ),
      body: _buildBody(context, ref, songsAsync, scanState),
    );
  }

  Widget _buildBody(
    BuildContext context,
    WidgetRef ref,
    AsyncValue<List<Song>> songsAsync,
    LibraryScanState scanState,
  ) {
    final theme = Theme.of(context);

    // Show scanning progress if active
    if (scanState.isScanning) {
      return _buildScanningState(context, scanState);
    }

    return songsAsync.when(
      loading: () => const SongListSkeleton(),
      error: (err, stack) => Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.error_outline,
                size: 64,
                color: theme.colorScheme.error.withValues(alpha: 0.6),
              ),
              const SizedBox(height: 16),
              Text(
                'Could not load songs',
                style: theme.textTheme.titleLarge,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Text(
                err.toString(),
                style: theme.textTheme.bodyMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              FilledButton.tonalIcon(
                onPressed: () => ref.invalidate(allSongsProvider),
                icon: const Icon(Icons.refresh),
                label: const Text('Retry'),
              ),
            ],
          ),
        ),
      ),
      data: (songs) {
        if (songs.isEmpty) {
          return _buildEmptyState(context, ref);
        }
        return _buildSongList(context, ref, songs);
      },
    );
  }

  Widget _buildScanningState(BuildContext context, LibraryScanState scanState) {
    final theme = Theme.of(context);
    final progress = scanState.totalFiles > 0
        ? scanState.scannedFiles / scanState.totalFiles
        : 0.0;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            SizedBox(
              width: 80,
              height: 80,
              child: CircularProgressIndicator(
                value: scanState.totalFiles > 0 ? progress : null,
                strokeWidth: 4,
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'Scanning Music...',
              style: theme.textTheme.titleLarge,
            ),
            const SizedBox(height: 8),
            Text(
              scanState.totalFiles > 0
                  ? '${scanState.scannedFiles} of ${scanState.totalFiles} files processed'
                  : 'Searching for audio files...',
              style: theme.textTheme.bodyMedium,
            ),
            if (scanState.error != null) ...[
              const SizedBox(height: 16),
              Text(
                scanState.error!,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.error,
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);
    // Show scan error if present
    final scanState = ref.watch(libraryScanProvider);
    if (scanState.error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.warning_amber_rounded,
                size: 64,
                color: theme.colorScheme.error.withValues(alpha: 0.6),
              ),
              const SizedBox(height: 16),
              Text(
                scanState.error!,
                style: theme.textTheme.bodyMedium,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              FilledButton.tonalIcon(
                onPressed: () => _pickAndScanFolder(context, ref),
                icon: const Icon(Icons.refresh),
                label: const Text('Try Again'),
              ),
            ],
          ),
        ),
      );
    }

    return EmptyState(
      icon: Icons.library_music_outlined,
      title: 'Your Library is Empty',
      subtitle: 'Add your music folder to start listening',
      actionLabel: 'Scan Music Folder',
      onAction: () => _pickAndScanFolder(context, ref),
    );
  }

  Widget _buildSongList(
    BuildContext context,
    WidgetRef ref,
    List<Song> songs,
  ) {
    // Apply current sort
    final sort = ref.watch(_songSortProvider);
    final sorted = _applySort(songs, sort);

    return RefreshIndicator(
      onRefresh: () async {
        ref.invalidate(allSongsProvider);
      },
      child: ListView.builder(
        itemCount: sorted.length,
        itemBuilder: (context, index) {
          final song = sorted[index];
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
      ),
    );
  }

  List<Song> _applySort(List<Song> songs, SongSort sort) {
    final sorted = List<Song>.from(songs);
    switch (sort) {
      case SongSort.title:
        sorted.sort((a, b) => a.title.compareTo(b.title));
      case SongSort.artist:
        sorted.sort((a, b) => (a.artist ?? '').compareTo(b.artist ?? ''));
      case SongSort.dateAdded:
        sorted.sort((a, b) => b.dateAdded.compareTo(a.dateAdded));
      case SongSort.duration:
        sorted.sort((a, b) => a.durationMs.compareTo(b.durationMs));
    }
    return sorted;
  }

  Future<void> _pickAndScanFolder(BuildContext context, WidgetRef ref) async {
    try {
      final dirPath = await FilePicker.platform.getDirectoryPath();
      if (dirPath == null) return; // User cancelled

      await ref.read(libraryScanProvider.notifier).scanFolder(dirPath);
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to pick folder: $e')),
        );
      }
    }
  }

  void _showSortSheet(BuildContext context, WidgetRef ref) {
    final currentSort = ref.read(_songSortProvider);

    showModalBottomSheet(
      context: context,
      builder: (ctx) {
        return SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                child: Text(
                  'Sort by',
                  style: Theme.of(ctx).textTheme.titleMedium,
                ),
              ),
              ...SongSort.values.map((sort) {
                return ListTile(
                  leading: Icon(
                    sort == currentSort
                        ? Icons.radio_button_checked
                        : Icons.radio_button_unchecked,
                  ),
                  title: Text(_sortLabel(sort)),
                  onTap: () {
                    ref.read(_songSortProvider.notifier).state = sort;
                    Navigator.of(ctx).pop();
                  },
                );
              }),
              const SizedBox(height: 8),
            ],
          ),
        );
      },
    );
  }

  String _sortLabel(SongSort sort) {
    switch (sort) {
      case SongSort.title:
        return 'Title';
      case SongSort.artist:
        return 'Artist';
      case SongSort.dateAdded:
        return 'Date Added';
      case SongSort.duration:
        return 'Duration';
    }
  }
}

/// Simple state provider for the current sort selection.
final _songSortProvider = StateProvider<SongSort>((ref) => SongSort.title);
