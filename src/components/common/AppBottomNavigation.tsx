import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  COMPONENT_SIZES,
} from '../../constants/theme';

interface NavigationItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

interface AppBottomNavigationProps {
  items: NavigationItem[];
  activeKey: string;
  onTabPress: (key: string) => void;
}

export default function AppBottomNavigation({
  items,
  activeKey,
  onTabPress,
}: AppBottomNavigationProps) {
  return (
    <View style={styles.container}>
      {items.map((item) => {
        const isActive = item.key === activeKey;

        return (
          <Pressable
            key={item.key}
            onPress={() => onTabPress(item.key)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: isActive }}
            style={styles.tab}
          >
            {item.icon && (
              <View style={styles.iconContainer}>
                {item.icon}
              </View>
            )}

            <Text
              style={[
                styles.label,
                isActive && styles.activeLabel,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: COMPONENT_SIZES.bottomNavigationHeight,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xxs,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.medium,
  },
  activeLabel: {
    color: COLORS.primary,
    fontWeight: FONT_WEIGHT.bold,
  },
});