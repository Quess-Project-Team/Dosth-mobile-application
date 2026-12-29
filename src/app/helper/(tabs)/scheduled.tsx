import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import AvailabilityTab from '../../../components/helper/scheduled/AvailabilityTab';
import CoverageTab from '../../../components/helper/scheduled/CoverageTab';
import OffersTab from '../../../components/helper/scheduled/OffersTab';
import UpcomingTab from '../../../components/helper/scheduled/UpcomingTab';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { BORDER_RADIUS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';

const SECTIONS = [
  { key: 'offers', label: 'Offers', Content: OffersTab },
  { key: 'upcoming', label: 'Upcoming', Content: UpcomingTab },
  { key: 'coverage', label: 'Coverage', Content: CoverageTab },
  { key: 'availability', label: 'Availability', Content: AvailabilityTab },
];

export default function HelperScheduledScreen() {
  const [activeKey, setActiveKey] = useState('offers');
  const { Content } = SECTIONS.find((s) => s.key === activeKey) ?? SECTIONS[0];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Scheduled jobs</Text>
      <View style={styles.tabs}>
        {SECTIONS.map((section) => {
          const selected = section.key === activeKey;
          return (
            <Pressable
              key={section.key}
              onPress={() => setActiveKey(section.key)}
              style={[styles.tab, selected && styles.tabSelected]}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{section.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Content />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.md },
  title: { color: COLORS.text, fontSize: FONT_SIZE.xxl, fontWeight: FONT_WEIGHT.bold },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  tab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surfaceSecondary,
  },
  tabSelected: { backgroundColor: COLORS.accent },
  tabText: { color: COLORS.textSecondary, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.medium },
  tabTextSelected: { color: COLORS.onAccent },
});
