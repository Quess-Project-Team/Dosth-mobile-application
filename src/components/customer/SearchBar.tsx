
import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import {
  CUSTOMER_COLORS,
  CUSTOMER_SPACING,
  CUSTOMER_RADIUS,
} from '../../constants/customerTheme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function SearchBar({
  value,
  onChangeText,
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Ionicons
        name="search-outline"
        size={22}
        color={CUSTOMER_COLORS.textSecondary}
      />

      <TextInput
        style={styles.input}
        placeholder="Search for services"
        placeholderTextColor={CUSTOMER_COLORS.textSecondary}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="Search for services"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CUSTOMER_COLORS.surface,
    borderRadius: CUSTOMER_RADIUS.md,
    paddingHorizontal: CUSTOMER_SPACING.md,
    height: 52,
    marginTop: CUSTOMER_SPACING.lg,
    gap: CUSTOMER_SPACING.sm,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: CUSTOMER_COLORS.textPrimary,
  },
});
