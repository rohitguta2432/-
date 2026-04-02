import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AudioProvider } from './src/context/AudioContext';
import { initDatabase } from './src/db/database';

export default function App() {
  useEffect(() => {
    initDatabase().catch((err) => {
      console.error('Failed to initialise database:', err);
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AudioProvider>
          <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
          <RootNavigator />
        </AudioProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
