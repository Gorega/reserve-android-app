// RootLayout.js
import React, { useEffect, useState, useRef } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { useLanguage } from '@/utils/languageContext';
import { getToken } from '@/utils/secureStore';
import { RTLWrapper } from './utils/RTLWrapper';
import { useTheme } from './utils/themeContext';
import { Colors } from './constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Component to handle theme-aware navigation
function AppNavigationStack({ colors }) {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        // Set the background color for the stack based on theme
        contentStyle: { backgroundColor: colors.background },
        // Add animation configuration to prevent white flash
        animation: 'fade',
        // Ensure transitions maintain the background color
        presentation: 'card',
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{ 
          gestureEnabled: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      />
      <Stack.Screen 
        name="+not-found" 
        options={{ 
          presentation: 'modal',
          contentStyle: { backgroundColor: colors.background } 
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    SpaceMono: require('@/assets/fonts/SpaceMono-Regular.ttf'),
  });

  const [appReady, setAppReady] = useState(false);
  const { language, setLanguage } = useLanguage();
  
  // Add state for RTL initialization
  const [rtlInitialized, setRtlInitialized] = useState(false);
  
  // Use theme from context - moved up here to ensure consistent hook order
  const { isDark, colorScheme } = useTheme();
  const colors = Colors[colorScheme];
  
  // Initialize RTL on component mount - using the simplified flag
  useEffect(() => {
    setRtlInitialized(true);
  }, []);


  // Bootstrap everything in one effect
  useEffect(() => {
    
    async function prepare() {
      try {
        // Load saved language
        const savedLanguage = await getToken('language');
        if (savedLanguage) {
          setLanguage(savedLanguage);
        }
        
        // Auth is now handled by the AuthProvider
      } catch (err) {
        console.warn('RootLayout bootstrap error:', err);
      } finally {
        setAppReady(true);
      }
    }
    
    prepare();
  }, [setLanguage]);

  // Hide splash when ready
  useEffect(() => {
    if (appReady && fontsLoaded) {
      SplashScreen.hideAsync().catch(err => {
      });
    } else {
    }
  }, [appReady, fontsLoaded]);

  // // Fetch user data
  // useEffect(() => {
  //   getRequest(`/api/users/${userId}`);
  // }, [userId]);

  // Render loading state until RTL is initialized
  if (!rtlInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  // Keep splash screen visible if update check is not complete or update is required
  if (!appReady || !fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <RTLWrapper>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <StatusBar style={colors.statusBarStyle} />
        <AppNavigationStack colors={colors} />
      </SafeAreaView>
    </RTLWrapper>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  // Your existing styles...
});