import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

import HomeScreen from '../screens/HomeScreen';
import LibraryScreen from '../screens/LibraryScreen';
import CollectionScreen from '../screens/CollectionScreen';
import VerseReaderScreen from '../screens/VerseReaderScreen';
import AudioPlayerScreen from '../screens/AudioPlayerScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SearchScreen from '../screens/SearchScreen';
import ReadingPlansScreen from '../screens/ReadingPlansScreen';
import MandirScreen from '../screens/MandirScreen';
import AskKrishnaScreen from '../screens/AskKrishnaScreen';

export type RootStackParamList = {
  HomeTabs: undefined;
  Collection: { category: string; title: string };
  VerseReader: { contentId: string };
  Search: undefined;
  ReadingPlans: undefined;
  Mandir: undefined;
  AskKrishna: undefined;
};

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
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="ReadingPlans" component={ReadingPlansScreen} />
        <Stack.Screen name="Mandir" component={MandirScreen} />
        <Stack.Screen name="AskKrishna" component={AskKrishnaScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
