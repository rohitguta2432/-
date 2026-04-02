import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAudio } from '../context/AudioContext';
import festivalsData from '../../content/festivals.json';
import audioSources from '../../content/audio-sources.json';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

interface ContentLink {
  type: 'verse' | 'audio';
  id: string;
  label: string;
}

interface Festival {
  date: string;
  name: string;
  nameHi: string;
  icon: string;
  contentLinks: ContentLink[];
}

const festivals: Festival[] = festivalsData.festivals as Festival[];

/**
 * Finds today's festival or the next upcoming one within 3 days.
 */
function getActiveFestival(): Festival | null {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

  // Check for today's festival first
  const todayFestival = festivals.find((f) => f.date === todayStr);
  if (todayFestival) return todayFestival;

  // Find the nearest upcoming festival within 3 days
  let nearest: Festival | null = null;
  let nearestDiff = Infinity;

  for (const f of festivals) {
    const fDate = new Date(f.date + 'T00:00:00');
    const diff = fDate.getTime() - now.getTime();
    if (diff > 0 && diff <= threeDaysMs && diff < nearestDiff) {
      nearest = f;
      nearestDiff = diff;
    }
  }

  return nearest;
}

function getDaysUntil(dateStr: string): number {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (dateStr === todayStr) return 0;
  const target = new Date(dateStr + 'T00:00:00');
  const today = new Date(todayStr + 'T00:00:00');
  return Math.ceil((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export default function FestivalBanner() {
  const navigation = useNavigation<NavProp>();
  const audio = useAudio();

  const festival = useMemo(() => getActiveFestival(), []);

  if (!festival) return null;

  const daysUntil = getDaysUntil(festival.date);
  const isToday = daysUntil === 0;

  const handleContentLink = (link: ContentLink) => {
    if (link.type === 'verse') {
      navigation.navigate('VerseReader', { contentId: link.id });
    } else if (link.type === 'audio') {
      // Find the track in audio sources and play it
      const allTracks = (audioSources as any).sources ?? [];
      const track = allTracks.find((t: any) => t.id === link.id);
      if (track) {
        audio.playTrack(track);
      }
    }
  };

  return (
    <View style={styles.banner}>
      <View style={styles.headerRow}>
        <Text style={styles.icon}>{festival.icon}</Text>
        <View style={styles.textColumn}>
          <Text style={styles.name}>{festival.name}</Text>
          <Text style={styles.nameHi}>{festival.nameHi}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {isToday ? 'Today!' : `In ${daysUntil} day${daysUntil > 1 ? 's' : ''}`}
          </Text>
        </View>
      </View>

      {festival.contentLinks.length > 0 && (
        <View style={styles.linksRow}>
          {festival.contentLinks.map((link, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.linkButton}
              activeOpacity={0.7}
              onPress={() => handleContentLink(link)}
            >
              <Text style={styles.linkButtonText}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.goldAccent,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 36,
    marginRight: 12,
  },
  textColumn: {
    flex: 1,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  nameHi: {
    color: colors.goldAccent,
    fontSize: 14,
    marginTop: 2,
  },
  badge: {
    backgroundColor: colors.saffron,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  linksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  linkButton: {
    borderWidth: 1,
    borderColor: colors.goldAccent,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  linkButtonText: {
    color: colors.goldAccent,
    fontSize: 13,
    fontWeight: '600',
  },
});
