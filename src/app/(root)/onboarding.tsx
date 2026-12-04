import { View, Text, Button } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useClerk } from '@clerk/expo';
import { router } from "expo-router";

export default function OnboardingScreen() {
    const { signOut } = useClerk();

  const handleLogout = async () => {
    try {
      await signOut();
      router.replace("/(auth)/sign-in");
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  return (
    <SafeAreaView>
      <Button title="Logout" onPress={handleLogout} />
    </SafeAreaView>
  );
}