import { Stack } from 'expo-router';
import React from 'react';

export default function MessagesLayout() {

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