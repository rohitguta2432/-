import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export type RootStackParamList = {
  HomeTabs: undefined;
  Collection: { category: string; title: string };
  VerseReader: { contentId: string };
  AudioPlayer: { trackId: string };
};

// Placeholder screens - will be replaced by actual screen files in later tasks
function PlaceholderScreen({ name }: { name: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#0D0D0D', justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ color: '#FFF', fontSize: 20 }}>{name}</Text>
    </View>
  );
}

function HomeScreen() {
  return <PlaceholderScreen name="Home" />;
}

function LibraryScreen() {
  return <PlaceholderScreen name="Library" />;
}

function AudioPlayerScreen() {
  return <PlaceholderScreen name="Player" />;
}

function SettingsScreen() {
  return <PlaceholderScreen name="Settings" />;
}

function CollectionScreen() {
  return <PlaceholderScreen name="Collection" />;
}

function VerseReaderScreen() {
  return <PlaceholderScreen name="VerseReader" />;
}

const Tab = createBottomTabNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Ionicons>['name'];

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Library') {
            iconName = 'library';
          } else if (route.name === 'Player') {
            iconName = 'play-circle';
          } else {
            iconName = 'settings';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Player" component={AudioPlayerScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeTabs" component={HomeTabs} />
        <Stack.Screen name="Collection" component={CollectionScreen} />
        <Stack.Screen name="VerseReader" component={VerseReaderScreen} />
        <Stack.Screen name="AudioPlayer" component={AudioPlayerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
