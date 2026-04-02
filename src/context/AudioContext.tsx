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
import { saveProgress, getProgress } from '../db/database';
import { getLocalUri } from '../utils/download-manager';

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
  shuffleEnabled: boolean;
  repeatMode: 'off' | 'all' | 'one';
  sleepTimerMs: number | null;
  playbackRate: number;
  isBuffering: boolean;
  loopTarget: number;
  loopCount: number;
}

export interface AudioContextType extends AudioState {
  playTrack: (track: Track, queue?: Track[]) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (positionMs: number) => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  stop: () => Promise<void>;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  setSleepTimer: (minutes: number | null) => void;
  setPlaybackRate: (rate: number) => Promise<void>;
  setLoopTarget: (count: number) => void;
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
  const playIdRef = useRef(0);
  const sleepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playNextRef = useRef<() => Promise<void>>(async () => {});

  const [state, setState] = useState<AudioState>({
    currentTrack: null,
    isPlaying: false,
    positionMs: 0,
    durationMs: 0,
    queue: [],
    shuffleEnabled: false,
    repeatMode: 'off',
    sleepTimerMs: null,
    playbackRate: 1.0,
    isBuffering: false,
    loopTarget: 0,
    loopCount: 0,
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
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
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
      if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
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
          isBuffering: status.isBuffering ?? false,
        }));

        if (status.didJustFinish) {
          // Persist completed progress — mark as fully played
          const totalMs = status.durationMillis ?? track.durationSeconds * 1000;
          saveProgress(track.id, track.category, totalMs, totalMs).catch(() => {});

          // Auto-advance
          const { repeatMode, loopTarget, loopCount } = stateRef.current;
          if (repeatMode === 'one') {
            if (loopTarget > 0) {
              const newCount = loopCount + 1;
              if (newCount >= loopTarget) {
                // Loop limit reached — pause and reset
                setState((prev) => ({ ...prev, loopCount: 0, loopTarget: 0 }));
                const sound = soundRef.current;
                if (sound) {
                  sound.setPositionAsync(0).then(() => sound.pauseAsync()).catch(() => {});
                }
              } else {
                // Continue looping
                setState((prev) => ({ ...prev, loopCount: newCount }));
                const sound = soundRef.current;
                if (sound) {
                  sound.setPositionAsync(0).then(() => sound.playAsync()).catch(() => {});
                }
              }
            } else {
              // Unlimited repeat-one
              const sound = soundRef.current;
              if (sound) {
                sound.setPositionAsync(0).then(() => sound.playAsync()).catch(() => {});
              }
            }
          } else {
            playNextRef.current().catch(() => {});
          }
        }
      },
    [],
  );

  // ---------------------------------------------------------------------------
  // playTrack
  // ---------------------------------------------------------------------------

  const playTrack = useCallback(
    async (track: Track, queue?: Track[]) => {
      const currentPlayId = ++playIdRef.current;

      // Unload any existing sound first
      await cleanup();

      // Configure audio session for background / silent-mode playback
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      // Prefer locally downloaded file over remote URL
      const localUri = await getLocalUri(track.id);
      const audioUri = localUri ?? track.sourceUrl;

      const onStatus = buildStatusCallback(track);

      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUri },
        { shouldPlay: true },
        onStatus,
      );

      // If a newer playTrack call was made while we were loading, discard this one
      if (currentPlayId !== playIdRef.current) {
        await sound.unloadAsync();
        return;
      }

      // Resume from saved position if available
      const saved = await getProgress(track.id);
      if (saved && saved.position > 0 && saved.position < saved.total) {
        await sound.setPositionAsync(saved.position);
      }

      soundRef.current = sound;

      // Periodic progress save every 10 seconds
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = setInterval(() => {
        const { currentTrack: ct, positionMs: pos, durationMs: dur } = stateRef.current;
        if (ct && pos > 0 && dur > 0) {
          saveProgress(ct.id, ct.category, pos, dur).catch(() => {});
        }
      }, 10000);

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
    const { currentTrack, queue, shuffleEnabled, repeatMode } = stateRef.current;
    if (!currentTrack || queue.length === 0) return;

    if (repeatMode === 'one') {
      const sound = soundRef.current;
      if (sound) {
        await sound.setPositionAsync(0);
        await sound.playAsync();
      }
      return;
    }

    const idx = queue.findIndex((t) => t.id === currentTrack.id);

    if (shuffleEnabled) {
      const otherIndices = queue.map((_, i) => i).filter((i) => i !== idx);
      if (otherIndices.length === 0) return;
      const randomIdx = otherIndices[Math.floor(Math.random() * otherIndices.length)];
      await playTrack(queue[randomIdx], queue);
      return;
    }

    if (idx >= queue.length - 1) {
      if (repeatMode === 'all') {
        await playTrack(queue[0], queue);
      }
      return;
    }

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

  // Keep playNextRef in sync so the status callback can call it
  useEffect(() => { playNextRef.current = playNext; }, [playNext]);

  // ---------------------------------------------------------------------------
  // toggleShuffle
  // ---------------------------------------------------------------------------

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, shuffleEnabled: !prev.shuffleEnabled }));
  }, []);

  // ---------------------------------------------------------------------------
  // cycleRepeatMode
  // ---------------------------------------------------------------------------

  const cycleRepeatMode = useCallback(() => {
    setState((prev) => {
      const modes: Array<'off' | 'all' | 'one'> = ['off', 'all', 'one'];
      const idx = modes.indexOf(prev.repeatMode);
      return { ...prev, repeatMode: modes[(idx + 1) % 3] };
    });
  }, []);

  // ---------------------------------------------------------------------------
  // setLoopTarget
  // ---------------------------------------------------------------------------

  const setLoopTarget = useCallback((count: number) => {
    setState((prev) => ({
      ...prev,
      loopTarget: count,
      loopCount: 0,
      // Automatically enable repeat-one when a loop target is set
      repeatMode: count > 0 ? 'one' : prev.repeatMode,
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // setSleepTimer
  // ---------------------------------------------------------------------------

  const setSleepTimer = useCallback((minutes: number | null) => {
    if (sleepTimerRef.current) {
      clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    if (minutes === null) {
      setState((prev) => ({ ...prev, sleepTimerMs: null }));
      return;
    }
    const totalMs = minutes * 60 * 1000;
    setState((prev) => ({ ...prev, sleepTimerMs: totalMs }));
    const startTime = Date.now();
    sleepTimerRef.current = setInterval(() => {
      const remaining = totalMs - (Date.now() - startTime);
      if (remaining <= 0) {
        if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
        sleepTimerRef.current = null;
        setState((prev) => ({ ...prev, sleepTimerMs: null }));
        const sound = soundRef.current;
        if (sound) sound.pauseAsync().catch(() => {});
      } else {
        setState((prev) => ({ ...prev, sleepTimerMs: remaining }));
      }
    }, 1000);
  }, []);

  // ---------------------------------------------------------------------------
  // setPlaybackRate
  // ---------------------------------------------------------------------------

  const setPlaybackRate = useCallback(async (rate: number) => {
    const sound = soundRef.current;
    if (sound) {
      await sound.setRateAsync(rate, true);
    }
    setState((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  // ---------------------------------------------------------------------------
  // stop
  // ---------------------------------------------------------------------------

  const stop = useCallback(async () => {
    if (sleepTimerRef.current) {
      clearInterval(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    await cleanup();

    setState({
      currentTrack: null,
      isPlaying: false,
      positionMs: 0,
      durationMs: 0,
      queue: [],
      shuffleEnabled: false,
      repeatMode: 'off',
      sleepTimerMs: null,
      playbackRate: 1.0,
      isBuffering: false,
      loopTarget: 0,
      loopCount: 0,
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
      toggleShuffle,
      cycleRepeatMode,
      setSleepTimer,
      setPlaybackRate,
      setLoopTarget,
    }),
    [state, playTrack, togglePlayPause, seekTo, playNext, playPrevious, stop,
     toggleShuffle, cycleRepeatMode, setSleepTimer, setPlaybackRate, setLoopTarget],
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
