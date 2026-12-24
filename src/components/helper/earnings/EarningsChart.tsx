import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  FONT_SIZE,
  SPACING,
  SHADOWS,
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
              ? Math.max((item.amount / maxAmount) * CHART_HEIGHT, 4)
              : 3;

          const isSelected = selectedDay === item.day;

          return (
            <Pressable
              key={item.day}
              style={({ pressed }) => [
                styles.dayColumn,
                pressed && styles.pressed,
              ]}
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
                          ? COLORS.accent
                          : COLORS.primaryMuted,
                    },
                    isSelected && styles.selectedBar,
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

              {isSelected && <View style={styles.selectionDot} />}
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
    height: CHART_HEIGHT + 38,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },

  dayColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    borderRadius: 8,
  },

  pressed: {
    opacity: 0.7,
  },

  barContainer: {
    width: '65%',
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  bar: {
    width: '100%',
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
  },

  selectedBar: {
    width: '85%',
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    ...SHADOWS.small,
  },

  dayLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },

  selectedDayLabel: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  selectionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginBottom: 2,
  },
});