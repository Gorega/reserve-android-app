import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, Animated } from 'react-native';
import { useAuth } from '../../utils/AuthContext';
import { useTheme } from '../../utils/themeContext';
import { Colors } from '@/constants/Colors';
import { RTLWrapper, useRTLStyles } from '../../utils/RTLWrapper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage, translations } from '../../utils/languageContext';

export default function HostLayout() {
  const { user, isAuthenticated } = useAuth();
  const { isRTL, language } = useLanguage(); // Get translation function and RTL status
  const rtl = useRTLStyles();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const { isDark, colorScheme } = useTheme();
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  // Define tab screens in an array to handle RTL ordering
  const tabScreens = useMemo(() => [
    {
      name: "index",
      title: translations[language].tabs.today,
      iconName: "today",
      iconOutlineName: "today-outline"
    },
    {
      name: "calendar",
      title: translations[language].tabs.calendar,
      iconName: "calendar",
      iconOutlineName: "calendar-outline"
    },
    {
      name: "listings",
      title: translations[language].tabs.listings,
      iconName: "home",
      iconOutlineName: "home-outline"
    },
    {
      name: "messages",
      title: translations[language].tabs.messages,
      iconName: "chatbubble",
      iconOutlineName: "chatbubble-outline"
    },
    {
      name: "menu",
      title: translations[language].tabs.menu,
      iconName: "menu",
      iconOutlineName: "menu-outline"
    }
    ], []);


  // Direct check for host mode with retry mechanism
  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;
    
    const checkHostMode = async () => {
      try {
        // Get host mode directly from AsyncStorage
        const hostMode = await AsyncStorage.getItem('isHostMode');
        
        // If we're authenticated and in host mode, show the layout
        if (isAuthenticated() && hostMode === 'true') {
          setIsReady(true);
          return true;
        } else if (isAuthenticated() && user?.is_provider && retryCount < maxRetries) {
          // If authenticated and a provider but hostMode is false, try to set it
          await AsyncStorage.setItem('isHostMode', 'true');
                    
          retryCount++;
          return false;
        } else {
          // If not in host mode after retries, redirect to profile
          router.replace('/(tabs)/profile');
          return true;
        }
      } catch (error) {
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

  const tabBarStyles = rtl.createStyles({
    tabBar: {
      backgroundColor: "transparent",
      shadowColor: "transparent",
      flexDirection: 'row',
      borderTopColor: colors.tabBarBorder,
      height: 60 + (Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0),
      paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 20) : 0,
    }
  });
  
  // Create TabLabel component to match (tabs) design
  const TabLabel = ({ focused, label }) => (
    <View style={{
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%', 
      paddingHorizontal: 4,
      marginTop: -4,
    }}>
      <Text 
        numberOfLines={1}
        ellipsizeMode="tail"
        style={{
          fontSize: 11,
          color: focused ? colors.primary : colors.textTertiary,
          fontWeight: focused ? '600' : '400',
          textAlign: 'center',
          maxWidth: '100%'
        }}
      >
        {label}
      </Text>
    </View>
  );
  
  // Create tab bar icon function to match (tabs) design
  const createTabBarIcon = (name, focused) => {
    return (
      <View style={{
        alignItems: 'center',
        justifyContent: 'center',
        height: 28,
        marginBottom: 3,
      }}>
        <Ionicons 
          name={focused ? name : `${name}-outline`} 
          size={focused ? 24 : 22} 
          color={focused ? colors.primary : colors.iconDefault} 
        />
      </View>
    );
  };

  return (
    <RTLWrapper>
      <Tabs
        screenOptions={{
          tabBarStyle: tabBarStyles.tabBar,
          tabBarItemStyle: {
            paddingHorizontal: 0,
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: 5,
            flex: 1,
          },
          tabBarShowLabel: true,
          tabBarHideOnKeyboard: true,
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.iconDefault,
          contentStyle: { 
            backgroundColor: colors.background
          }
        }}
      >
        {tabScreens.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => createTabBarIcon(tab.iconName.replace('-outline', ''), focused),
              tabBarLabel: ({ focused }) => (
                <TabLabel
                  focused={focused}
                  label={tab.title}
                />
              ),
            }}
          />
        ))}
      </Tabs>
    </RTLWrapper>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  }
}); 