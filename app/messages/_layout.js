import { Stack } from 'expo-router';
import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function MessagesLayout() {
  const { user } = useAuth();

  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Messages",
          headerShown: false
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          title: "Conversation",
          headerShown: false
        }}
      />
    </Stack>
  );
} 