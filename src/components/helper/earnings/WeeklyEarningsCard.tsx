import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppCard from '../../common/AppCard';
import EarningsChart, { type DailyEarning } from './EarningsChart';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../../constants/theme';

const WEEKLY_DATA: DailyEarning[] = [
  { day: 'Mon', amount: 360 },
  { day: 'Tue', amount: 480 },
  { day: 'Wed', amount: 0 },
  { day: 'Thu', amount: 240 },
  { day: 'Fri', amount: 900 },
  { day: 'Sat', amount: 480 },
  { day: 'Sun', amount: 780 },
];

export default function WeeklyEarningsCard() {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const weeklyTotal = WEEKLY_DATA.reduce(
    (total, item) => total + item.amount,
    0,
  );

  const selectedEarning = WEEKLY_DATA.find(
    (item) => item.day === selectedDay,
  );

  const displayedAmount = selectedEarning?.amount ?? weeklyTotal;

  const handleDayPress = (day: string) => {
    setSelectedDay((currentDay) =>
      currentDay === day ? null : day,
    );
  };

  return (
    <AppCard style={styles.card}>
      <Text style={styles.period}>
        {selectedDay ? `${selectedDay} earnings` : 'This week'}
      </Text>

      <Text style={styles.amount}>
        ₹{displayedAmount.toLocaleString('en-IN')}
      </Text>

      <View style={styles.chartContainer}>
        <EarningsChart
          data={WEEKLY_DATA}
          selectedDay={selectedDay}
          onDayPress={handleDayPress}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },

  period: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.medium,
  },

  amount: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxxl,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.xs,
  },

  chartContainer: {
    marginTop: SPACING.lg,
  },
});