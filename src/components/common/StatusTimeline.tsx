import React from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../constants/theme';

export type TimelineStatus =
  | 'completed'
  | 'current'
  | 'upcoming';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  status: TimelineStatus;
}

interface StatusTimelineProps {
  items: TimelineItem[];
}

export default function StatusTimeline({
  items,
}: StatusTimelineProps) {
  return (
    <View style={styles.container}>
      {items.map((item, index) => {
        const isCompleted = item.status === 'completed';
        const isCurrent = item.status === 'current';
        const isLast = index === items.length - 1;

        const indicatorColor = isCompleted
          ? COLORS.success
          : isCurrent
            ? COLORS.primary
            : COLORS.border;

        return (
          <View key={item.id} style={styles.row}>
            <View style={styles.timelineColumn}>
              <View
                style={[
                  styles.indicator,
                  {
                    backgroundColor: indicatorColor,
                    borderColor: indicatorColor,
                  },
                ]}
              />

              {!isLast && (
                <View
                  style={[
                    styles.connector,
                    {
                      backgroundColor: isCompleted
                        ? COLORS.success
                        : COLORS.border,
                    },
                  ]}
                />
              )}
            </View>

            <View style={styles.content}>
              <Text
                style={[
                  styles.title,
                  item.status === 'upcoming' && styles.upcomingTitle,
                ]}
              >
                {item.title}
              </Text>

              {item.description && (
                <Text style={styles.description}>
                  {item.description}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    minHeight: 64,
  },
  timelineColumn: {
    width: 24,
    alignItems: 'center',
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    marginTop: 3,
  },
  connector: {
    width: 2,
    flex: 1,
    marginVertical: 3,
  },
  content: {
    flex: 1,
    paddingBottom: SPACING.md,
    paddingLeft: SPACING.sm,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },
  upcomingTitle: {
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.regular,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: SPACING.xs,
  },
});