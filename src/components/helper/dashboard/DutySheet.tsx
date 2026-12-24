import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

export function DutyPill({ onOff }: { onOff: () => void }) {
  return (
    <Pressable style={s.pill} onPress={onOff} accessibilityRole="switch" accessibilityState={{ checked: true }} accessibilityLabel="On duty">
      <Text style={s.pillText}>On duty</Text>
      <View style={s.track}><View style={s.thumb} /></View>
    </Pressable>
  );
}

const STEPS = [
  ['time-outline', 'Go on duty when you are free.'],
  ['call-outline', 'A job nearby rings on this screen.'],
  ['cash-outline', 'See the tasks and amount, then slide to accept.'],
] as const;

export function HowYouGetJobs() {
  return (
    <View style={s.steps}>
      <Text style={s.heading}>How you get jobs</Text>
      {STEPS.map(([icon, text], i) => (
        <View key={icon} style={s.row}>
          <View style={s.icon}><Ionicons name={icon} size={18} color="#17152B" /></View>
          <Text style={s.text}>{i + 1}. {text}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#17152B', borderRadius: 30, paddingVertical: 10, paddingHorizontal: 16 },
  pillText: { color: '#FFFFFF', fontWeight: '800' },
  track: { width: 44, height: 24, borderRadius: 12, backgroundColor: '#FFC61A', alignItems: 'flex-end', padding: 3 },
  thumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#17152B' },
  steps: { gap: 12, marginTop: 16 },
  heading: { color: '#17152B', fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF4D1', alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, color: '#17152B' },
});
