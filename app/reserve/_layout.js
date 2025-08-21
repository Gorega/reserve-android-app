import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useLanguage } from '../../utils/languageContext';
import FixedHeader from '../../components/FixedHeader';
import { translations } from '../../utils/languageContext';

export default function ReserveLayout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isRTL, language } = useLanguage();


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
        header:()=>{
          return <FixedHeader title={translations[language].static.reservation} />
        }, 
        headerBackVisible: false,
        gestureEnabled: true,
        gestureDirection: 'horizontal',
      }}
    >
      <Stack.Screen
        name="[id]"
        options={{
          title:translations[language].static.reservation,
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="payment"
        options={{
          title:translations[language].static.payment,
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="confirm"
        options={{
          title:translations[language].static.confirm,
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