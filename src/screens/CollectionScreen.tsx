import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeroImage from '../components/HeroImage';
import FilterTabs from '../components/FilterTabs';
import ContentListItem from '../components/ContentListItem';
import MiniPlayer from '../components/MiniPlayer';
import { useAudio, Track } from '../context/AudioContext';
import { isFavorite, addFavorite, removeFavorite, getRecentProgress } from '../db/database';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import audioData from '../../content/audio-sources.json';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CollectionRouteProp = RouteProp<RootStackParamList, 'Collection'>;

const FILTER_TABS = ['All', 'Favorites', 'Recent'] as const;
const CONTENT_TYPE = 'audio';

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function CollectionScreen() {
  const route = useRoute<CollectionRouteProp>();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { playTrack } = useAudio();

  const { category, title } = route.params;

  const [activeTab, setActiveTab] = useState<string>('All');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [recentIds, setRecentIds] = useState<Set<string>>(new Set());

  // Filter all audio sources by the route category (memoized to prevent FlatList thrashing)
  const categoryItems = useMemo<Track[]>(
    () => (audioData.sources as Track[]).filter((item) => item.category === category),
    [category],
  );

  // ---------------------------------------------------------------------------
  // Load favorites on mount
  // ---------------------------------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      const [favResults, recentRows] = await Promise.all([
        Promise.all(categoryItems.map((item) => isFavorite(CONTENT_TYPE, item.id))),
        getRecentProgress(),
      ]);

      if (!cancelled) {
        const favSet = new Set<string>();
        categoryItems.forEach((item, idx) => {
          if (favResults[idx]) {
            favSet.add(item.id);
          }
        });
        setFavorites(favSet);
        setRecentIds(new Set(recentRows.map((r) => r.content_id)));
      }
    }

    loadData().catch(() => {
      // Best-effort — ignore DB errors on mount
    });

    return () => {
      cancelled = true;
    };
  }, [category, categoryItems]);

  // ---------------------------------------------------------------------------
  // Filtered list
  // ---------------------------------------------------------------------------

  const filteredItems: Track[] = useMemo(() => {
    if (activeTab === 'Favorites') {
      return categoryItems.filter((item) => favorites.has(item.id));
    }
    if (activeTab === 'Recent') {
      return categoryItems.filter((item) => recentIds.has(item.id));
    }
    return categoryItems;
  }, [activeTab, categoryItems, favorites, recentIds]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleGoBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleToggleFavorite = useCallback(
    async (itemId: string) => {
      const isCurrentlyFavorite = favorites.has(itemId);

      try {
        if (isCurrentlyFavorite) {
          await removeFavorite(CONTENT_TYPE, itemId);
          setFavorites((prev) => {
            const next = new Set(prev);
            next.delete(itemId);
            return next;
          });
        } else {
          await addFavorite(CONTENT_TYPE, itemId);
          setFavorites((prev) => new Set(prev).add(itemId));
        }
      } catch {
        // Best-effort — ignore DB errors
      }
    },
    [favorites],
  );

  const handlePlay = useCallback(
    (item: Track) => {
      playTrack(item, categoryItems).catch(() => {
        // Best-effort — ignore playback errors
      });
    },
    [playTrack, categoryItems],
  );

  // ---------------------------------------------------------------------------
  // Render item
  // ---------------------------------------------------------------------------

  const renderItem = useCallback(
    ({ item }: { item: Track }) => (
      <View style={styles.itemWrapper}>
        <ContentListItem
          title={item.title}
          subtitle={item.category}
          duration={item.duration}
          isFavorite={favorites.has(item.id)}
          onPlay={() => handlePlay(item)}
          onToggleFavorite={() => handleToggleFavorite(item.id)}
        />
      </View>
    ),
    [favorites, handlePlay, handleToggleFavorite],
  );

  const keyExtractor = useCallback((item: Track) => item.id, []);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {/* Back button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={handleGoBack}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
      </TouchableOpacity>

      <FlatList
        data={filteredItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <HeroImage label="SACRED DEVOTION" title={title} />
            <View style={styles.tabsWrapper}>
              <FilterTabs
                tabs={[...FILTER_TABS]}
                active={activeTab}
                onSelect={setActiveTab}
              />
            </View>
          </>
        }
      />
      <MiniPlayer />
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
  backButton: {
    position: 'absolute',
    top: 48,
    left: 20,
    zIndex: 10,
  },
  tabsWrapper: {
    marginVertical: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  itemWrapper: {
    marginBottom: 12,
  },
});
