import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/Colors';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider, useLanguage } from '@/context/LanguageContext';
import { useColorScheme } from '@/hooks/useColorScheme';

// Separate component that uses language and theme hooks
// This ensures hooks are used within their providers
function AppContent() {
  const colorScheme = useColorScheme();
  const { isRTL } = useLanguage();
  
  // Use a custom approach for RTL without I18nManager.forceRTL
  const theme = {
    ...(colorScheme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(colorScheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      primary: Colors[colorScheme ?? 'light'].primary,
      background: Colors[colorScheme ?? 'light'].background,
    },
    // Add RTL direction to the theme
    direction: isRTL ? 'rtl' : 'ltr',
  };

  return (
    <View style={styles.container}>
      <ThemeProvider value={theme}>
        <Stack
          screenOptions={{
            headerShown: false,
            // Apply RTL styles to the stack navigator
            headerLeft: isRTL ? () => null : undefined,
            headerRight: !isRTL ? () => null : undefined,
            // Add this to ensure content can be drawn edge-to-edge
            contentStyle: { backgroundColor: 'transparent' },
            // Set edges to bottom for the entire app
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(host)" options={{ headerShown: false }} />
          <Stack.Screen name="search-results" options={{ headerShown: false, presentation: 'modal' }} />
          <Stack.Screen name="auth" options={{ headerShown: false }} />
          <Stack.Screen name="listing" options={{ headerShown: false }} />
          <Stack.Screen name="messages" options={{ headerShown: false }} />
          <Stack.Screen name="reserve" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar 
          style={colorScheme === 'dark' ? 'dark' : 'dark'} 
          translucent={true}
        />
      </ThemeProvider>
    </View>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
      <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: 'black' }}>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </AuthProvider>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
}); 