
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';

import {
  COLORS,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

type ServiceIconName = React.ComponentProps<
  typeof Ionicons
>['name'];

interface ServiceCardProps {
  title: string;
  rate: string;
  icon: ServiceIconName;
  onPress: () => void;
}

export default function ServiceCard({
  title,
  rate,
  icon,
  onPress,
}: ServiceCardProps) {
  return (
    <Pressable
      style={styles.wrapper}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${rate} per hour`}
    >
      <AppCard
        style={styles.card}
        padding={12}
        bordered
        elevated={false}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name={icon}
            size={22}
            color={COLORS.primary}
          />
        </View>

        <Text
          style={styles.title}
          numberOfLines={2}
        >
          {title}
        </Text>

        <Text style={styles.rate}>
          {rate} / hour
        </Text>
      </AppCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '48%',
  },

  card: {
    flex: 1,
    minHeight: 120,
    justifyContent: 'space-between',
    borderRadius: BORDER_RADIUS.lg,
  },

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 3,
  },

  rate: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
});
