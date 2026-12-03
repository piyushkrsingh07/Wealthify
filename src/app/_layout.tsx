import { Slot, Stack } from "expo-router";
import { View,Text, TextInput, TouchableOpacity, FlatList} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import "../../global.css"



export default function RootGroupLayout() {
  return (
    <Slot /> // like children in react
  )
}
