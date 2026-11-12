import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  SPACING,
} from '../../../constants/theme';

export interface DailyEarning {
  day: string;
  amount: number;
}

interface EarningsChartProps {
  data: DailyEarning[];
  selectedDay: string | null;
  onDayPress: (day: string) => void;
}

const CHART_HEIGHT = 100;

export default function EarningsChart({
  data,
  selectedDay,
  onDayPress,
}: EarningsChartProps) {
  const maxAmount = Math.max(...data.map((item) => item.amount), 1);

  return (
    <View style={styles.container}>
      <View style={styles.chart}>
        {data.map((item) => {
          const barHeight =
            item.amount > 0
              ? (item.amount / maxAmount) * CHART_HEIGHT
              : 2;

          const isSelected = selectedDay === item.day;

          return (
            <Pressable
              key={item.day}
              style={styles.dayColumn}
              onPress={() => onDayPress(item.day)}
              accessibilityRole="button"
              accessibilityLabel={`${item.day}, ₹${item.amount}`}
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isSelected
                        ? COLORS.primaryDark
                        : item.amount > 0
                          ? COLORS.primary
                          : COLORS.primaryMuted,
                    },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.dayLabel,
                  isSelected && styles.selectedDayLabel,
                ]}
              >
                {item.day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },

  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: CHART_HEIGHT + 36,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  dayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },

  barContainer: {
    width: '75%',
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
  },

  bar: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },

  dayLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },

  selectedDayLabel: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
});