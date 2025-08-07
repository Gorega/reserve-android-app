import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import { I18nManager, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useLanguage } from '@/context/LanguageContext';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { isRTL, t } = useLanguage();
  const insets = useSafeAreaInsets();
  
  const tabBarColor = Colors[colorScheme ?? 'light'];

  // Define tab screens in an array to handle RTL ordering
  const tabScreens = useMemo(() => [
    {
      name: "index",
      title: t('common.indexTab'),
      iconName: "search"
    },
    {
      name: "wishlists",
      title: t('wishlist.wishlists'),
      iconName: "heart"
    },
    {
      name: "reservations",
      title: t('reservations.myReservations'),
      iconName: "calendar"
    },
    {
      name: "messages",
      title: t('messages.title'),
      iconName: "chatbox"
    },
    {
      name: "profile",
      title: t('profile.account'),
      iconName: "person"
    }
  ], [t]);

  // If RTL, reverse the tab order
  const orderedTabs = useMemo(() => {
    return isRTL ? [...tabScreens].reverse() : tabScreens;
  }, [isRTL, tabScreens]);

  // Force RTL layout for the tabs if language is RTL
  useEffect(() => {
    if (isRTL) {
      I18nManager.forceRTL(true);
    } else {
      I18nManager.forceRTL(false);
    }
  }, [isRTL]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: tabBarColor.primary,
        tabBarInactiveTintColor: tabBarColor.tabIconDefault,
        headerShown: false,
        tabBarBackground: TabBarBackground,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          ...Platform.select({
            ios: {
              position: 'absolute',
              borderTopWidth: 0,
              elevation: 0,
              shadowOpacity: 0.1,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: -2 },
              height: 60,
            },
            android: {
              elevation: 8,
              backgroundColor: tabBarColor.background,
              borderTopWidth: 0,
              height: 80,
            },
            default: {
              borderTopWidth: 0,
              height: 60,
            },
          }),
        },
        // Add this to ensure content can be drawn edge-to-edge
        contentStyle: { 
          backgroundColor: 'transparent',
        },
      }}>
      {orderedTabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused }) => (
              <Ionicons 
                size={focused ? 30 : 28} 
                name={focused ? tab.iconName : `${tab.iconName}-outline`} 
                color={color} 
              />
            ),
            tabBarLabelStyle: {
              ...styles.label,
              textAlign: isRTL ? 'right' : 'left',
              writingDirection: isRTL ? 'rtl' : 'ltr',
            },
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    marginTop: 2,
  },
});