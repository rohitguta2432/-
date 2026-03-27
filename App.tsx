import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AudioProvider } from './src/context/AudioContext';
import { initDatabase } from './src/db/database';

export default function App() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <AudioProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      <RootNavigator />
    </AudioProvider>
  );
}
