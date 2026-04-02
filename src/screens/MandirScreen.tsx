import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Audio } from 'expo-av';
import { colors } from '../theme/colors';
import { getPreference, setPreference } from '../db/database';

// ---------------------------------------------------------------------------
// Deity Data
// ---------------------------------------------------------------------------

interface Deity {
  id: string;
  name: string;
  nameHi: string;
  emoji: string;
  mantra: string;
  aartiUrl: string;
}

const DEITIES: Deity[] = [
  {
    id: 'krishna',
    name: 'Lord Krishna',
    nameHi: 'श्री कृष्ण',
    emoji: '🪈',
    mantra: 'ॐ नमो भगवते वासुदेवाय',
    aartiUrl: 'https://archive.org/download/AartiSangrah/01AartiKunj-Bihari.mp3',
  },
  {
    id: 'rama',
    name: 'Lord Rama',
    nameHi: 'श्री राम',
    emoji: '🏹',
    mantra: 'श्री राम जय राम जय जय राम',
    aartiUrl: 'https://archive.org/download/AartiSangrah/07AartiShriRamayan.mp3',
  },
  {
    id: 'shiva',
    name: 'Lord Shiva',
    nameHi: 'श्री शिव',
    emoji: '🔱',
    mantra: 'ॐ नमः शिवाय',
    aartiUrl: 'https://archive.org/download/AartiSangrah/02OmJaiShivOmkara.mp3',
  },
  {
    id: 'hanuman',
    name: 'Lord Hanuman',
    nameHi: 'श्री हनुमान',
    emoji: '🙏',
    mantra: 'ॐ हं हनुमते नमः',
    aartiUrl: 'https://archive.org/download/AartiSangrah/04AartiKijaiHanuman.mp3',
  },
  {
    id: 'ganesh',
    name: 'Lord Ganesh',
    nameHi: 'श्री गणेश',
    emoji: '🐘',
    mantra: 'ॐ गं गणपतये नमः',
    aartiUrl: 'https://archive.org/download/AartiSangrah/03JaiGaneshDeva.mp3',
  },
  {
    id: 'durga',
    name: 'Maa Durga',
    nameHi: 'माँ दुर्गा',
    emoji: '🦁',
    mantra: 'ॐ दुं दुर्गायै नमः',
    aartiUrl: 'https://archive.org/download/AartiSangrah/05AmbeMaaDurgaAarti.mp3',
  },
  {
    id: 'lakshmi',
    name: 'Maa Lakshmi',
    nameHi: 'माँ लक्ष्मी',
    emoji: '🪷',
    mantra: 'ॐ श्रीं महालक्ष्म्यै नमः',
    aartiUrl: 'https://archive.org/download/AartiSangrah/06OmJaiLakshmiMata.mp3',
  },
];

// ---------------------------------------------------------------------------
// Bell Sound URL (public domain temple bell)
// ---------------------------------------------------------------------------

const BELL_SOUND_URL = 'https://archive.org/download/temple-bell-sound/temple-bell.mp3';

// ---------------------------------------------------------------------------
// Animated Diya Component
// ---------------------------------------------------------------------------

function AnimatedDiya() {
  const flameScale = useSharedValue(1);
  const flameOpacity = useSharedValue(1);
  const flameRotate = useSharedValue(0);

  useEffect(() => {
    flameScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.9, { duration: 350, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.05, { duration: 300, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );

    flameOpacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 500 }),
        withTiming(1, { duration: 400 }),
      ),
      -1,
      true,
    );

    flameRotate.value = withRepeat(
      withSequence(
        withTiming(3, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(-3, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 400, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
  }, [flameScale, flameOpacity, flameRotate]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: flameScale.value },
      { rotate: `${flameRotate.value}deg` },
    ],
    opacity: flameOpacity.value,
  }));

  return (
    <View style={diyaStyles.container}>
      {/* Flame */}
      <Animated.View style={[diyaStyles.flame, flameStyle]}>
        <View style={diyaStyles.flameInner} />
        <View style={diyaStyles.flameOuter} />
      </Animated.View>
      {/* Wick */}
      <View style={diyaStyles.wick} />
      {/* Diya base */}
      <View style={diyaStyles.base}>
        <View style={diyaStyles.oil} />
      </View>
    </View>
  );
}

const diyaStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 90,
    width: 60,
  },
  flame: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: -2,
  },
  flameInner: {
    width: 10,
    height: 22,
    borderRadius: 5,
    backgroundColor: '#FFD700',
  },
  flameOuter: {
    width: 16,
    height: 12,
    borderRadius: 8,
    backgroundColor: '#FF8C00',
    marginTop: -8,
    opacity: 0.6,
  },
  wick: {
    width: 2,
    height: 6,
    backgroundColor: '#333',
  },
  base: {
    width: 40,
    height: 14,
    borderRadius: 20,
    backgroundColor: '#CD7F32',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  oil: {
    width: 30,
    height: 8,
    borderRadius: 10,
    backgroundColor: '#DAA520',
    marginTop: -2,
  },
});

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function MandirScreen() {
  const navigation = useNavigation();
  const [selectedDeity, setSelectedDeity] = useState<Deity>(DEITIES[0]);
  const [isAartiPlaying, setIsAartiPlaying] = useState(false);
  const aartiSoundRef = useRef<Audio.Sound | null>(null);
  const bellSoundRef = useRef<Audio.Sound | null>(null);

  // Load saved deity preference
  useEffect(() => {
    getPreference('ishta-devta').then((id) => {
      if (id) {
        const deity = DEITIES.find((d) => d.id === id);
        if (deity) setSelectedDeity(deity);
      }
    }).catch(() => {});
  }, []);

  // Cleanup sounds on unmount
  useEffect(() => {
    return () => {
      aartiSoundRef.current?.unloadAsync().catch(() => {});
      bellSoundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const handleSelectDeity = useCallback(async (deity: Deity) => {
    setSelectedDeity(deity);
    await setPreference('ishta-devta', deity.id);

    // Stop current aarti if playing
    if (aartiSoundRef.current) {
      await aartiSoundRef.current.stopAsync().catch(() => {});
      await aartiSoundRef.current.unloadAsync().catch(() => {});
      aartiSoundRef.current = null;
      setIsAartiPlaying(false);
    }
  }, []);

  const handleBellPress = useCallback(async () => {
    try {
      if (bellSoundRef.current) {
        await bellSoundRef.current.replayAsync();
      } else {
        const { sound } = await Audio.Sound.createAsync(
          { uri: BELL_SOUND_URL },
          { shouldPlay: true },
        );
        bellSoundRef.current = sound;
      }
    } catch {
      // Silent fail — bell is non-critical
    }
  }, []);

  const handleAartiToggle = useCallback(async () => {
    try {
      if (isAartiPlaying && aartiSoundRef.current) {
        await aartiSoundRef.current.pauseAsync();
        setIsAartiPlaying(false);
        return;
      }

      if (aartiSoundRef.current) {
        await aartiSoundRef.current.playAsync();
        setIsAartiPlaying(true);
        return;
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: selectedDeity.aartiUrl },
        { shouldPlay: true },
      );
      aartiSoundRef.current = sound;
      setIsAartiPlaying(true);

      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsAartiPlaying(false);
        }
      });
    } catch {
      // Silent fail
    }
  }, [isAartiPlaying, selectedDeity.aartiUrl]);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Virtual Mandir</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Deity Display */}
        <View style={styles.deitySection}>
          <Text style={styles.deityEmoji}>{selectedDeity.emoji}</Text>
          <Text style={styles.deityName}>{selectedDeity.name}</Text>
          <Text style={styles.deityNameHi}>{selectedDeity.nameHi}</Text>
          <Text style={styles.mantraText}>{selectedDeity.mantra}</Text>
        </View>

        {/* Diya Row */}
        <View style={styles.diyaRow}>
          <AnimatedDiya />
          <View style={styles.diyaSpacer} />
          <AnimatedDiya />
        </View>

        {/* Bell Button */}
        <TouchableOpacity
          style={styles.bellButton}
          onPress={handleBellPress}
          activeOpacity={0.7}
        >
          <Text style={styles.bellEmoji}>🔔</Text>
          <Text style={styles.bellLabel}>Ring Bell</Text>
        </TouchableOpacity>

        {/* Aarti Button */}
        <TouchableOpacity
          style={[styles.aartiButton, isAartiPlaying && styles.aartiButtonActive]}
          onPress={handleAartiToggle}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isAartiPlaying ? 'pause-circle' : 'play-circle'}
            size={28}
            color={isAartiPlaying ? colors.background : colors.goldAccent}
          />
          <Text
            style={[
              styles.aartiButtonText,
              isAartiPlaying && styles.aartiButtonTextActive,
            ]}
          >
            {isAartiPlaying ? 'Pause Aarti' : 'Play Aarti'}
          </Text>
        </TouchableOpacity>

        {/* Deity Picker */}
        <View style={styles.pickerSection}>
          <Text style={styles.pickerLabel}>CHOOSE YOUR ISHTA DEVTA</Text>
          <View style={styles.pickerGrid}>
            {DEITIES.map((deity) => {
              const isSelected = deity.id === selectedDeity.id;
              return (
                <TouchableOpacity
                  key={deity.id}
                  style={[styles.pickerItem, isSelected && styles.pickerItemSelected]}
                  onPress={() => handleSelectDeity(deity)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.pickerEmoji}>{deity.emoji}</Text>
                  <Text
                    style={[
                      styles.pickerName,
                      isSelected && styles.pickerNameSelected,
                    ]}
                  >
                    {deity.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.goldAccent,
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    alignItems: 'center',
  },
  deitySection: {
    alignItems: 'center',
    marginTop: 32,
  },
  deityEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  deityName: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  deityNameHi: {
    color: colors.goldAccent,
    fontSize: 20,
    marginBottom: 12,
  },
  mantraText: {
    color: colors.goldAccent,
    fontSize: 16,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  diyaRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginTop: 32,
    gap: 60,
  },
  diyaSpacer: {
    width: 20,
  },
  bellButton: {
    alignItems: 'center',
    marginTop: 32,
    backgroundColor: colors.card,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bellEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  bellLabel: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  aartiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: colors.card,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.goldAccent,
    gap: 10,
  },
  aartiButtonActive: {
    backgroundColor: colors.goldAccent,
  },
  aartiButtonText: {
    color: colors.goldAccent,
    fontSize: 16,
    fontWeight: '700',
  },
  aartiButtonTextActive: {
    color: colors.background,
  },
  pickerSection: {
    marginTop: 40,
    width: '100%',
  },
  pickerLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 16,
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  pickerItem: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 90,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerItemSelected: {
    borderColor: colors.goldAccent,
    backgroundColor: colors.surface,
  },
  pickerEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  pickerName: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  pickerNameSelected: {
    color: colors.goldAccent,
  },
});
