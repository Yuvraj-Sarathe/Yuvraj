import 'package:flutter/material.dart';
import '../../core/database/app_database.dart';
import '../../core/utils/file_utils.dart';

/// Reusable list tile widget displaying a single [Song].
class SongTile extends StatelessWidget {
  final Song song;
  final VoidCallback? onTap;
  final VoidCallback? onLongPress;
  final Widget? trailing;
  final bool showAlbum;
  final bool showDuration;

  const SongTile({
    super.key,
    required this.song,
    this.onTap,
    this.onLongPress,
    this.trailing,
    this.showAlbum = true,
    this.showDuration = true,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final duration = Duration(milliseconds: song.durationMs);

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        ListTile(
          leading: Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(8),
              color: theme.colorScheme.surfaceContainerHighest
                  .withValues(alpha: 0.4),
            ),
            child: Icon(
              Icons.music_note,
              size: 20,
              color: theme.colorScheme.onSurface.withValues(alpha: 0.5),
            ),
          ),
          title: Text(
            song.title,
            style: theme.textTheme.titleMedium?.copyWith(fontSize: 13),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          subtitle: Text(
            '${song.artist ?? 'Unknown Artist'} · ${song.album ?? 'Unknown Album'}',
            style: theme.textTheme.bodySmall?.copyWith(fontSize: 11),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          trailing: showDuration
              ? Text(
                  FileUtils.formatDuration(duration),
                  style: theme.textTheme.labelSmall,
                )
              : trailing,
          onTap: onTap,
          onLongPress: onLongPress,
        ),
        Divider(
          height: 1,
          thickness: 0.5,
          indent: 72,
          color: theme.colorScheme.outlineVariant.withValues(alpha: 0.2),
        ),
      ],
    );
  }
}
