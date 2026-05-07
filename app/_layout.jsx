import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal/add-client" options={{ presentation: 'modal', headerShown: true, title: 'Add Client', headerTintColor: '#F26522' }} />
        <Stack.Screen name="modal/add-deal" options={{ presentation: 'modal', headerShown: true, title: 'New Deal', headerTintColor: '#F26522' }} />
        <Stack.Screen name="modal/log-activity" options={{ presentation: 'modal', headerShown: true, title: 'Log Activity', headerTintColor: '#F26522' }} />
        <Stack.Screen name="modal/add-event" options={{ presentation: 'modal', headerShown: true, title: 'Add Event', headerTintColor: '#F26522' }} />
        <Stack.Screen name="modal/settings" options={{ presentation: 'modal', headerShown: true, title: 'Settings', headerTintColor: '#F26522' }} />
      </Stack>
    </>
  );
}
