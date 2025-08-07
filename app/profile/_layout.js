import { Stack } from 'expo-router';
import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export default function ProfileLayout() {
  const { isRTL } = useLanguage();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        // Handle RTL navigation animations
        animationDuration: 200,
      }}
    />
  );
} 