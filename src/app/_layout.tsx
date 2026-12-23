import { Stack } from 'expo-router';
import { AuthProvider } from '../context/authContext';
import AppDialogHost from '../components/common/AppDialogHost';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
      </Stack>
      <AppDialogHost isRoot />
    </AuthProvider>
  );
}