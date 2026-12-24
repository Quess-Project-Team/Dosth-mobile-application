import { useRef, useState } from 'react';
import { ActivityIndicator, Animated, PanResponder, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

type Props = { title: string; onConfirm: () => void; disabled?: boolean; loading?: boolean };

export default function SlideButton({ title, onConfirm, disabled, loading }: Props) {
  const x = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState(0);
  const latest = useRef({ width, onConfirm, blocked: false });
  latest.current = { width, onConfirm, blocked: Boolean(disabled || loading) };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.current.blocked,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) =>
        x.setValue(Math.max(0, Math.min(g.dx, latest.current.width - 56))),
      onPanResponderRelease: (_, g) => {
        if (g.dx > (latest.current.width - 56) * 0.75) latest.current.onConfirm();
        Animated.spring(x, { toValue: 0, useNativeDriver: false }).start();
      },
      onPanResponderTerminate: () => x.setValue(0),
    }),
  ).current;

  return (
    <View
      style={[styles.track, disabled && { opacity: 0.6 }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => !latest.current.blocked && onConfirm()}
    >
      {loading ? <ActivityIndicator color="#17152B" /> : <Text style={styles.title}>{title}</Text>}
      <Animated.View {...responder.panHandlers} style={[styles.thumb, { transform: [{ translateX: x }] }]}>
        <Ionicons name="chevron-forward" size={22} color="#FFC61A" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 56, borderRadius: 16, backgroundColor: '#FFC61A', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#17152B', fontWeight: '800', fontSize: 15 },
  thumb: { position: 'absolute', left: 4, top: 4, width: 48, height: 48, borderRadius: 13, backgroundColor: '#17152B', alignItems: 'center', justifyContent: 'center' },
});
