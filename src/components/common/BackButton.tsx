import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

// Zero-height anchor: the button floats over the screen and takes no space.
export default function BackButton({ fallback }: { fallback: Href }) {
  return (
    <View style={{ height: 0, zIndex: 10 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
        style={{ position: 'absolute', top: 8, left: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}
      >
        <Ionicons name="arrow-back" size={24} color="#151629" />
      </Pressable>
    </View>
  );
}
