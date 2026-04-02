import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import CategoryCard from '../components/CategoryCard';
import QuoteCard from '../components/QuoteCard';
import SadhanaTracker from '../components/SadhanaTracker';
import StreakCalendar from '../components/StreakCalendar';
import MiniPlayer from '../components/MiniPlayer';
import { getPreference } from '../db/database';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import PanchangCard from '../components/PanchangCard';
import FestivalBanner from '../components/FestivalBanner';
import quotesData from '../../content/daily-quotes.json';

type HomeScreenNavProp = NativeStackNavigationProp<RootStackParamList>;

const quotes = quotesData.quotes;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavProp>();
  const insets = useSafeAreaInsets();
  const [userName, setUserName] = useState<string>('Devotee');

  useEffect(() => {
    let active = true;
    getPreference('userName').then((name) => {
      if (active && name) {
        setUserName(name);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const todayIndex = new Date().getDate() % quotes.length;
  const todayQuote = quotes[todayIndex];

  const handleReflect = useCallback(() => {
    Alert.alert('Reflect on Wisdom', todayQuote.sanskrit + '\n\n' + todayQuote.english);
  }, [todayQuote]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Header showSearch showMenu={false} onSearchPress={() => navigation.navigate('Search' as any)} />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting Section */}
        <View style={styles.section}>
          <Text style={styles.namasteText}>NAMASTE, {userName.toUpperCase()}</Text>
          <Text style={styles.taglineText}>
            Embrace the{' '}
            <Text style={styles.taglineItalic}>Divine Silence</Text>
            {' '}within.
          </Text>
        </View>

        {/* Panchang */}
        <View style={styles.section}>
          <PanchangCard />
        </View>

        {/* Festival Banner */}
        <View style={styles.section}>
          <FestivalBanner />
        </View>

        {/* Daily Quote */}
        <View style={styles.section}>
          <QuoteCard quote={todayQuote.english} source={todayQuote.source} />
          <TouchableOpacity style={styles.reflectButton} activeOpacity={0.7} onPress={handleReflect}>
            <Text style={styles.reflectButtonText}>Reflect on Wisdom</Text>
          </TouchableOpacity>
        </View>

        {/* Ask Krishna */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.askKrishnaCard}
            onPress={() => navigation.navigate('AskKrishna')}
            activeOpacity={0.7}
          >
            <Text style={styles.askKrishnaEmoji}>{'🙏'}</Text>
            <View style={styles.askKrishnaText}>
              <Text style={styles.askKrishnaTitle}>Ask Krishna</Text>
              <Text style={styles.askKrishnaSubtitle}>
                Find scriptural guidance for life's questions
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.goldAccent} />
          </TouchableOpacity>
        </View>

        {/* Sacred Library */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sacred Library</Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate('HomeTabs' as any, { screen: 'Library' })}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCell}>
              <CategoryCard
                icon="📖"
                title="Ramayan"
                subtitle="7 Kandas • 24k Verses"
                onPress={() =>
                  navigation.navigate('Collection', {
                    category: 'ramayan',
                    title: 'Ramayan',
                  })
                }
              />
            </View>
            <View style={styles.gridCell}>
              <CategoryCard
                icon="🙏"
                title="Bhagavad Gita"
                subtitle="18 Chapters • 700 Verses"
                onPress={() =>
                  navigation.navigate('VerseReader', {
                    contentId: 'gita-ch01',
                  })
                }
              />
            </View>
          </View>

          <View style={styles.gridRow}>
            <View style={styles.gridCell}>
              <CategoryCard
                icon="🙏"
                title="Chalisa"
                subtitle="40 Verses • Daily Devotion"
                onPress={() =>
                  navigation.navigate('VerseReader', {
                    contentId: 'hanuman-chalisa',
                  })
                }
              />
            </View>
            <View style={styles.gridCell}>
              <CategoryCard
                icon="🔥"
                title="Aarti"
                subtitle="Rhythmic Praise • 12 Tracks"
                onPress={() =>
                  navigation.navigate('Collection', {
                    category: 'aarti',
                    title: 'Aarti Collection',
                  })
                }
              />
            </View>
          </View>
        </View>

        {/* Sadhana Tracker */}
        <View style={styles.section}>
          <SadhanaTracker />
        </View>

        {/* Streak Calendar */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Sadhana Calendar</Text>
          </View>
          <StreakCalendar />
        </View>

        {/* Reading Plans */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Reading Plans</Text>
          </View>
          <TouchableOpacity
            style={styles.readingPlansCard}
            onPress={() => navigation.navigate('ReadingPlans' as any)}
            activeOpacity={0.7}
          >
            <View style={styles.readingPlansIcon}>
              <Text style={{ fontSize: 24 }}>{'📅'}</Text>
            </View>
            <View style={styles.readingPlansInfo}>
              <Text style={styles.readingPlansTitle}>Start a Reading Plan</Text>
              <Text style={styles.readingPlansSub}>Structured paths for Gita, Chalisa, Aarti and more</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Virtual Mandir */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.mandirCard}
            onPress={() => navigation.navigate('Mandir' as any)}
            activeOpacity={0.7}
          >
            <Text style={styles.mandirEmoji}>{'🛕'}</Text>
            <View style={styles.readingPlansInfo}>
              <Text style={styles.mandirTitle}>Virtual Mandir</Text>
              <Text style={styles.readingPlansSub}>
                Light a diya, ring the bell, play aarti
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  namasteText: {
    color: colors.goldAccent,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  taglineText: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 36,
  },
  taglineItalic: {
    fontStyle: 'italic',
  },
  reflectButton: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.goldAccent,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'center',
  },
  reflectButtonText: {
    color: colors.goldAccent,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewAllText: {
    color: colors.goldAccent,
    fontSize: 14,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  gridCell: {
    flex: 1,
  },
  readingPlansCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  readingPlansIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  readingPlansInfo: {
    flex: 1,
  },
  readingPlansTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  readingPlansSub: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  mandirCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  mandirEmoji: {
    fontSize: 32,
    marginRight: 14,
  },
  mandirTitle: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  askKrishnaCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.goldAccent,
  },
  askKrishnaEmoji: {
    fontSize: 32,
    marginRight: 14,
  },
  askKrishnaText: {
    flex: 1,
  },
  askKrishnaTitle: {
    color: colors.goldAccent,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  askKrishnaSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
  },
});
