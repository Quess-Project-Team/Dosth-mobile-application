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
// Web only: no sideways scroll, no width jump.
if (typeof document !== 'undefined' && document.head) {
  const style = document.createElement('style');
  style.textContent = 'html,body{overflow-x:hidden;scrollbar-gutter:stable;overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}';
  document.head.appendChild(style);
}

// Web only: visible keyboard focus.
if (typeof document !== 'undefined' && document.head) {
  const style = document.createElement('style');
  style.textContent = ':focus-visible{outline:2px solid #392276!important;outline-offset:2px}';
  document.head.appendChild(style);
}
