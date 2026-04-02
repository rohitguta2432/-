import * as FileSystem from 'expo-file-system';
import { saveDownload, getDownload, deleteDownloadRecord } from '../db/database';

const AUDIO_DIR = FileSystem.documentDirectory + 'audio/';

/**
 * Ensure the audio directory exists before writing files.
 */
async function ensureAudioDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
  }
}

/**
 * Download an MP3 track to local storage and persist the record in the DB.
 */
export async function downloadTrack(
  trackId: string,
  sourceUrl: string,
): Promise<string> {
  await ensureAudioDir();

  const localUri = AUDIO_DIR + trackId + '.mp3';

  const result = await FileSystem.downloadAsync(sourceUrl, localUri);

  const info = await FileSystem.getInfoAsync(localUri);
  const sizeBytes = info.exists && 'size' in info ? (info.size ?? 0) : 0;

  await saveDownload(trackId, localUri, sizeBytes);

  return result.uri;
}

/**
 * Return the local file URI for a downloaded track, or null if not available.
 */
export async function getLocalUri(trackId: string): Promise<string | null> {
  const row = await getDownload(trackId);
  if (!row) return null;

  const info = await FileSystem.getInfoAsync(row.file_path);
  if (!info.exists) {
    // DB record exists but file is missing — clean up stale record
    await deleteDownloadRecord(trackId);
    return null;
  }

  return row.file_path;
}

/**
 * Delete a downloaded track file and its DB record.
 */
export async function deleteTrack(trackId: string): Promise<void> {
  const row = await getDownload(trackId);
  if (row) {
    const info = await FileSystem.getInfoAsync(row.file_path);
    if (info.exists) {
      await FileSystem.deleteAsync(row.file_path, { idempotent: true });
    }
    await deleteDownloadRecord(trackId);
  }
}

/**
 * Check whether a track has been downloaded and the file still exists.
 */
export async function isDownloaded(trackId: string): Promise<boolean> {
  const uri = await getLocalUri(trackId);
  return uri !== null;
}
