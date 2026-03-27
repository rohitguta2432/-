import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { saveProgress } from '../db/database';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Track {
  id: string;
  title: string;
  titleHi: string;
  category: string;
  sourceUrl: string;
  duration: string;
  durationSeconds: number;
  imageKey: string;
}

export interface AudioState {
  currentTrack: Track | null;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  queue: Track[];
}

export interface AudioContextType extends AudioState {
  playTrack: (track: Track, queue?: Track[]) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (positionMs: number) => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  stop: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AudioContext = createContext<AudioContextType | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const soundRef = useRef<Audio.Sound | null>(null);

  const [state, setState] = useState<AudioState>({
    currentTrack: null,
    isPlaying: false,
    positionMs: 0,
    durationMs: 0,
    queue: [],
  });

  // Keep a ref to the current state so callbacks always see the latest value
  // without causing dependency re-evaluations in useCallback.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // ---------------------------------------------------------------------------
  // Cleanup helper
  // ---------------------------------------------------------------------------

  const cleanup = useCallback(async () => {
    const sound = soundRef.current;
    if (sound) {
      soundRef.current = null;
      try {
        await sound.unloadAsync();
      } catch {
        // Ignore errors during cleanup
      }
    }
  }, []);

  // Unload sound when the provider unmounts
  useEffect(() => {
    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // Playback status callback
  // ---------------------------------------------------------------------------

  const buildStatusCallback = useCallback(
    (track: Track) =>
      (status: AVPlaybackStatus) => {
        if (!status.isLoaded) return;

        setState((prev) => ({
          ...prev,
          isPlaying: status.isPlaying,
          positionMs: status.positionMillis,
          durationMs: status.durationMillis ?? prev.durationMs,
        }));

        if (status.didJustFinish) {
          // Persist completed progress
          saveProgress(
            track.id,
            track.category,
            status.positionMillis,
            status.durationMillis ?? track.durationSeconds * 1000,
          ).catch(() => {
            // Best-effort — ignore DB errors
          });
        }
      },
    [],
  );

  // ---------------------------------------------------------------------------
  // playTrack
  // ---------------------------------------------------------------------------

  const playTrack = useCallback(
    async (track: Track, queue?: Track[]) => {
      // Unload any existing sound first
      await cleanup();

      // Configure audio session for background / silent-mode playback
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      const onStatus = buildStatusCallback(track);

      const { sound } = await Audio.Sound.createAsync(
        { uri: track.sourceUrl },
        { shouldPlay: true },
        onStatus,
      );

      soundRef.current = sound;

      setState((prev) => ({
        ...prev,
        currentTrack: track,
        isPlaying: true,
        positionMs: 0,
        durationMs: 0,
        queue: queue ?? prev.queue,
      }));
    },
    [cleanup, buildStatusCallback],
  );

  // ---------------------------------------------------------------------------
  // togglePlayPause
  // ---------------------------------------------------------------------------

  const togglePlayPause = useCallback(async () => {
    const sound = soundRef.current;
    if (!sound) return;

    if (stateRef.current.isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  }, []);

  // ---------------------------------------------------------------------------
  // seekTo
  // ---------------------------------------------------------------------------

  const seekTo = useCallback(async (positionMs: number) => {
    const sound = soundRef.current;
    if (!sound) return;
    await sound.setPositionAsync(positionMs);
  }, []);

  // ---------------------------------------------------------------------------
  // playNext
  // ---------------------------------------------------------------------------

  const playNext = useCallback(async () => {
    const { currentTrack, queue } = stateRef.current;
    if (!currentTrack || queue.length === 0) return;

    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx === -1 || idx >= queue.length - 1) return;

    await playTrack(queue[idx + 1], queue);
  }, [playTrack]);

  // ---------------------------------------------------------------------------
  // playPrevious
  // ---------------------------------------------------------------------------

  const playPrevious = useCallback(async () => {
    const { currentTrack, queue } = stateRef.current;
    if (!currentTrack || queue.length === 0) return;

    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    if (idx <= 0) return;

    await playTrack(queue[idx - 1], queue);
  }, [playTrack]);

  // ---------------------------------------------------------------------------
  // stop
  // ---------------------------------------------------------------------------

  const stop = useCallback(async () => {
    await cleanup();

    setState({
      currentTrack: null,
      isPlaying: false,
      positionMs: 0,
      durationMs: 0,
      queue: [],
    });
  }, [cleanup]);

  // ---------------------------------------------------------------------------
  // Context value
  // ---------------------------------------------------------------------------

  const value: AudioContextType = useMemo(
    () => ({
      ...state,
      playTrack,
      togglePlayPause,
      seekTo,
      playNext,
      playPrevious,
      stop,
    }),
    // state changes (position ticks, isPlaying) are intentional re-renders;
    // action callbacks are stable via useCallback with empty deps.
    [state, playTrack, togglePlayPause, seekTo, playNext, playPrevious, stop],
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAudio(): AudioContextType {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
