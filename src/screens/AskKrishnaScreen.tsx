import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { RootStackParamList } from '../navigation/RootNavigator';
import verseTopics from '../../content/verse-topics.json';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface Message {
  id: string;
  role: 'user' | 'krishna';
  text: string;
  verseResults?: VerseResult[];
}

interface VerseResult {
  verseId: string;
  contentId: string;
  summary: string;
  score: number;
}

// ---------------------------------------------------------------------------
// Keyword Matching Engine
// ---------------------------------------------------------------------------

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'shall', 'may', 'might', 'can', 'a', 'an', 'the',
  'and', 'but', 'or', 'nor', 'not', 'no', 'so', 'if', 'then', 'than',
  'too', 'very', 'just', 'about', 'above', 'after', 'again', 'all',
  'also', 'any', 'because', 'before', 'between', 'both', 'by', 'each',
  'for', 'from', 'get', 'got', 'here', 'how', 'in', 'into', 'it',
  'its', 'more', 'most', 'much', 'of', 'on', 'only', 'other', 'our',
  'out', 'over', 'own', 'same', 'she', 'he', 'they', 'this', 'that',
  'these', 'those', 'through', 'to', 'under', 'up', 'us', 'we',
  'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why',
  'with', 'you', 'your', 'feel', 'feeling', 'want', 'need', 'know',
  'think', 'going', 'really', 'like', 'dont', "don't", 'im', "i'm",
]);

const synonyms = verseTopics.topicSynonyms as Record<string, string[]>;
const vocabulary = new Set(verseTopics.topicVocabulary);

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function resolveTopics(tokens: string[]): string[] {
  const topics: string[] = [];
  for (const token of tokens) {
    if (vocabulary.has(token)) {
      topics.push(token);
    }
    const mapped = synonyms[token];
    if (mapped) {
      topics.push(...mapped);
    }
  }
  return [...new Set(topics)];
}

function findVerses(query: string): VerseResult[] {
  const tokens = tokenize(query);
  const matchedTopics = resolveTopics(tokens);

  if (matchedTopics.length === 0) {
    // Fallback: return devotion-related verses
    matchedTopics.push('devotion', 'peace', 'faith');
  }

  const scored: VerseResult[] = verseTopics.verses.map((v) => {
    let score = 0;
    for (const topic of matchedTopics) {
      if (v.topics.includes(topic)) {
        score++;
      }
    }
    return {
      verseId: v.verseId,
      contentId: v.contentId,
      summary: v.summary,
      score,
    };
  });

  return scored
    .filter((v) => v.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

const KRISHNA_INTROS = [
  'Here is what the scriptures say about your question:',
  'The eternal wisdom speaks to this:',
  'I found these relevant teachings for you:',
  'The sacred texts offer this guidance:',
  'Let the ancient wisdom illuminate your path:',
];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function AskKrishnaScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'krishna',
      text: 'Namaste! I am here to help you find guidance from the sacred scriptures. Ask me anything about life, duty, love, fear, peace, or any question on your mind.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const handleSend = useCallback(() => {
    const query = inputText.trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: query,
    };

    const results = findVerses(query);
    const introIdx = Math.floor(Math.random() * KRISHNA_INTROS.length);

    const krishnaMsg: Message = {
      id: `krishna-${Date.now()}`,
      role: 'krishna',
      text:
        results.length > 0
          ? KRISHNA_INTROS[introIdx]
          : 'I could not find a specific verse for that question, but remember: the divine is always within you. Try asking about topics like karma, dharma, peace, love, fear, meditation, or duty.',
      verseResults: results.length > 0 ? results : undefined,
    };

    setMessages((prev) => [...prev, userMsg, krishnaMsg]);
    setInputText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [inputText]);

  const handleVersePress = useCallback(
    (contentId: string) => {
      navigation.navigate('VerseReader', { contentId });
    },
    [navigation],
  );

  const renderMessage = useCallback(
    ({ item }: { item: Message }) => {
      const isUser = item.role === 'user';
      return (
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.krishnaBubble,
          ]}
        >
          {!isUser && (
            <Text style={styles.krishnaLabel}>Sri Krishna</Text>
          )}
          <Text style={[styles.messageText, isUser && styles.userText]}>
            {item.text}
          </Text>
          {item.verseResults?.map((result) => (
            <TouchableOpacity
              key={result.verseId}
              style={styles.verseResultCard}
              onPress={() => handleVersePress(result.contentId)}
              activeOpacity={0.7}
            >
              <Text style={styles.verseResultId}>{result.verseId}</Text>
              <Text style={styles.verseResultSummary}>{result.summary}</Text>
              <Text style={styles.verseResultLink}>Read full verse →</Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    },
    [handleVersePress],
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Ask Krishna</Text>
          <Text style={styles.headerSubtitle}>Find wisdom in the scriptures</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messageList}
        showsVerticalScrollIndicator={false}
      />

      {/* Input */}
      <View style={[styles.inputRow, { paddingBottom: insets.bottom + 12 }]}>
        <TextInput
          style={styles.textInput}
          placeholder="Ask a life question..."
          placeholderTextColor={colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          multiline={false}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSend}
          activeOpacity={0.7}
        >
          <Ionicons name="send" size={20} color={colors.background} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.goldAccent,
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  messageBubble: {
    maxWidth: '85%',
    marginBottom: 12,
    padding: 14,
    borderRadius: 16,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  krishnaBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  krishnaLabel: {
    color: colors.goldAccent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  messageText: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#FFFFFF',
  },
  verseResultCard: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  verseResultId: {
    color: colors.goldAccent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  verseResultSummary: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 6,
  },
  verseResultLink: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  textInput: {
    flex: 1,
    backgroundColor: colors.card,
    color: colors.textPrimary,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 10,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.goldAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
