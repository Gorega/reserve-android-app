import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useLanguage } from '../../context/LanguageContext';

export default function ReserveLayout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { t, isRTL } = useLanguage();


  const handleGoBack = () => {
    // Check if we have a listingId in params
    const listingId = params?.listingId;
    // Check if we have a bookingId (coming from reservations screen)
    const bookingId = params?.bookingId;
    
    if (listingId) {
      // If we have a listingId, navigate back to that listing
      router.push(`/listing/${listingId}`);
    } else if (bookingId) {
      // If we have a bookingId, navigate back to reservations
      router.push('/reservations');
    } else {
      // Otherwise just go back
      router.back();
    }
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerLeft: () => (
          <TouchableOpacity 
          style={[styles.backButton, isRTL && { flexDirection: 'row-reverse' }]} 
            onPress={handleGoBack}
            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          >
            <Ionicons name={isRTL ? "arrow-forward" : "arrow-back"} size={24} color="#000" />
          </TouchableOpacity>
        ),
        headerBackVisible: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
      }}
    >
      <Stack.Screen
        name="[id]"
        options={{
          title:t('reservations.reservation'),
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="payment"
        options={{
          title:t('reservations.payment'),
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="confirm"
        options={{
          title:t('reservations.confirm'),
          headerShown: true,
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 8,
  },
}); 