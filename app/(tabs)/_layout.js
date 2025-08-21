import { Tabs } from 'expo-router';
import { useLanguage } from '../../utils/languageContext';
import React from 'react';
import { Text, View, Platform, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Feather from '@expo/vector-icons/Feather';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useAuth } from "../../utils/AuthContext";
import { RTLWrapper, useRTLStyles } from '../../utils/RTLWrapper';
import { useTheme } from '../../utils/themeContext';
import { Colors } from '@/constants/Colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { translations } from '../../utils/languageContext';

export default function TabLayout() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const addButtonScale = new Animated.Value(1);
  const rtl = useRTLStyles();
  const insets = useSafeAreaInsets();
  
  // Add theme context
  const { isDark, colorScheme } = useTheme();
  const colors = Colors[colorScheme];

  const createTabBarIcon = (Component, name, focused) => {
    return (
      <View style={{
        alignItems: 'center',
        justifyContent: 'center',
        height: 28,
        marginBottom: 3,
      }}>
        <Component 
          name={name} 
          size={focused ? 24 : 22} 
          color={focused ? colors.primary : colors.iconDefault} 
        />
      </View>
    );
  };

  // Animation for the add button
  const animateAddButton = () => {
    Animated.sequence([
      Animated.timing(addButtonScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(addButtonScale, {
        toValue: 1.1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(addButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Update TabLabel component to use theme colors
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

  // Update the tab array with these changes
  const tabs = [
    {
      name: "index",
      options: {
        header: () => <></>,
        tabBarLabel: ({focused}) => (
          <TabLabel
            focused={focused}
            label={translations[language].tabs.explore}
          />
        ),
        tabBarIcon: ({focused}) => createTabBarIcon(Ionicons, "search-outline", focused),
      },
    },
    {
      name: "wishlists",
      options: {
        tabBarLabel: ({focused}) => (
          <TabLabel
            focused={focused}
            label={translations[language].tabs.wishlists}
          />
        ),
        headerShown: false,
        tabBarIcon: ({focused}) => createTabBarIcon(Feather, "heart", focused)
      },
    },
    {
      name: "reservations",
      options: {
        tabBarLabel: ({focused}) => (
          <TabLabel
            focused={focused}
            label={translations[language].tabs.reservations}
          />
        ),
        headerShown: false,
        tabBarIcon: ({focused}) => createTabBarIcon(MaterialCommunityIcons, "text-box-outline", focused)
      },
    },
    {
      name: "messages",
      options: {
        tabBarLabel: ({focused}) => (
          <TabLabel
            focused={focused}
            label={translations[language].tabs.messages}
          />
        ),
        headerShown: false,
        tabBarIcon: ({focused}) => createTabBarIcon(MaterialCommunityIcons, "message-outline", focused)
      },
    },
    {
      name: "profile",
      options: {
        tabBarLabel: ({focused}) => (
          <TabLabel
            focused={focused}
            label={translations[language].tabs.profile}
          />
        ),
        headerShown: false,
        tabBarIcon: ({focused}) => createTabBarIcon(AntDesign, "user", focused)
      },
    },
  ];
  
  // Use RTL-aware styles for the tab bar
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
  
  // Move the styles inside the component
  const styles = {
    addButtonContainer: {
      top: -4,
      justifyContent: 'center',
      alignItems: 'center',
      height: 50,
      width: Platform.OS === 'ios' ? 70 : 60,
    },
    addButtonWrapper: {
      borderRadius: 30,
      shadowColor: colors.primary,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.35,
      shadowRadius: 6,
      elevation: 8,
    },
    addButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: colors.background,
    },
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
          headerShown: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.iconDefault,
        }}
      >
        {/* No need to reverse the tabs manually, RTLWrapper will handle it */}
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={tab.options}
          />
        ))}
      </Tabs>
    </RTLWrapper>
  );
}