import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@react-navigation/native';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function HostLayout() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage(); // Get translation function and RTL status
  const theme = useTheme(); // Get theme which includes RTL direction
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const insets = useSafeAreaInsets();

  // Define tab screens in an array to handle RTL ordering
  const tabScreens = useMemo(() => [
    {
      name: "index",
      title: t('host.today'),
      iconName: "today",
      iconOutlineName: "today-outline"
    },
    {
      name: "calendar",
      title: t('host.calendar'),
      iconName: "calendar",
      iconOutlineName: "calendar-outline"
    },
    {
      name: "listings",
      title: t('host.listings'),
      iconName: "home",
      iconOutlineName: "home-outline"
    },
    {
      name: "messages",
      title: t('messages.title'),
      iconName: "chatbubble",
      iconOutlineName: "chatbubble-outline"
    },
    {
      name: "menu",
      title: t('host.menu'),
      iconName: "menu",
      iconOutlineName: "menu-outline"
    }
  ], [t]);

  // If RTL, reverse the tab order
  const orderedTabs = useMemo(() => {
    return isRTL ? [...tabScreens].reverse() : tabScreens;
  }, [isRTL, tabScreens]);

  // Direct check for host mode with retry mechanism
  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;
    
    const checkHostMode = async () => {
      try {
        // Get host mode directly from AsyncStorage
        const hostMode = await AsyncStorage.getItem('isHostMode');
        console.log('Host Layout - Check attempt', retryCount + 1, ':', { 
          hostMode, 
          isAuth: isAuthenticated(),
          userId: user?.id,
          isProvider: user?.is_provider
        });
        
        // If we're authenticated and in host mode, show the layout
        if (isAuthenticated() && hostMode === 'true') {
          console.log('Host Layout - Access granted');
          setIsReady(true);
          return true;
        } else if (isAuthenticated() && user?.is_provider && retryCount < maxRetries) {
          // If authenticated and a provider but hostMode is false, try to set it
          console.log('Host Layout - User is provider but hostMode is false, setting to true');
          await AsyncStorage.setItem('isHostMode', 'true');
          
          // Verify the change
          const verifyValue = await AsyncStorage.getItem('isHostMode');
          console.log('Host Layout - Verification: isHostMode in AsyncStorage =', verifyValue);
          
          retryCount++;
          return false;
        } else {
          // If not in host mode after retries, redirect to profile
          console.log('Host Layout - Not in host mode after retries, redirecting');
          router.replace('/(tabs)/profile');
          return true;
        }
      } catch (error) {
        console.error('Host Layout - Error:', error);
        router.replace('/(tabs)/profile');
        return true;
      }
    };
    
    const attemptCheck = async () => {
      const done = await checkHostMode();
      if (!done && retryCount < maxRetries) {
        // Retry after a delay
        setTimeout(attemptCheck, 500);
      }
    };
    
    attemptCheck();
  }, [isAuthenticated, router, user]);

  // Show loading indicator while checking
  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5A5F" />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF5A5F',
        tabBarInactiveTintColor: '#717171',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarStyle: {
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
        headerShown: false,
        // Add this to ensure content can be drawn edge-to-edge
        contentStyle: { 
          backgroundColor: 'transparent',
          direction: isRTL ? 'rtl' : 'ltr',
        },
        // Apply RTL layout direction based on language context
        tabBarItemStyle: { 
          flexDirection: isRTL ? 'row-reverse' : 'row' 
        },
      }}
    >
      {orderedTabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons 
                name={focused ? tab.iconName : tab.iconOutlineName} 
                size={24} 
                color={focused ? '#FF5A5F' : '#717171'} 
              />
            ),
            tabBarLabel: ({ focused }) => (
              <Text style={[
                styles.tabLabel, 
                focused && styles.tabLabelFocused,
                isRTL && { writingDirection: 'rtl' }
              ]}>
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#717171',
  },
  tabLabelFocused: {
    color: '#FF5A5F',
    fontWeight: '600',
  },
}); 