import { Slot, Stack } from "expo-router";
import { View,Text, TextInput, TouchableOpacity, FlatList} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import "../../global.css"
import { ClerkProvider } from '@clerk/expo'
import { tokenCache } from '@clerk/expo/token-cache'
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query/client";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

if (!publishableKey) {
  throw new Error('Add your Clerk Publishable Key to the .env file')
}

export default function RootLayout() {

  
  return (
    <QueryClientProvider client={queryClient}>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <Slot /> 
    </ClerkProvider>
     </QueryClientProvider>


  )
}
