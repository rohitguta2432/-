import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import HeroImage from '../components/HeroImage';
import FilterTabs from '../components/FilterTabs';
import ContentListItem from '../components/ContentListItem';
import { useAudio, Track } from '../context/AudioContext';
import { isFavorite, addFavorite, removeFavorite } from '../db/database';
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
  const { playTrack } = useAudio();

  const { category, title } = route.params;

  const [activeTab, setActiveTab] = useState<string>('All');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  // Filter all audio sources by the route category
  const categoryItems: Track[] = (audioData.sources as Track[]).filter(
    (item) => item.category === category,
  );

  // ---------------------------------------------------------------------------
  // Load favorites on mount
  // ---------------------------------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      const results = await Promise.all(
        categoryItems.map((item) => isFavorite(CONTENT_TYPE, item.id)),
      );

      if (!cancelled) {
        const favSet = new Set<string>();
        categoryItems.forEach((item, idx) => {
          if (results[idx]) {
            favSet.add(item.id);
          }
        });
        setFavorites(favSet);
      }
    }

    loadFavorites().catch(() => {
      // Best-effort — ignore DB errors on mount
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // ---------------------------------------------------------------------------
  // Filtered list
  // ---------------------------------------------------------------------------

  const filteredItems: Track[] = activeTab === 'Favorites'
    ? categoryItems.filter((item) => favorites.has(item.id))
    : categoryItems;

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
    <View style={styles.screen}>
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
    paddingTop: 44,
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
