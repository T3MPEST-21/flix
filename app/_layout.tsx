import { Stack } from "expo-router";
import './globals.css'
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/constants/constants";

export default function RootLayout() {
  return <SafeAreaProvider>
    <SafeAreaView style={{flex: 1, backgroundColor: colors.primary}}>
      <Stack>
    <Stack.Screen 
    name="(tabs)"
    options={{
      headerShown: false
    }}/>
    <Stack.Screen 
    name="movies/[id]"
    options={{
      headerShown: false
    }}/>
  </Stack>
    </SafeAreaView>
  </SafeAreaProvider>;
}
