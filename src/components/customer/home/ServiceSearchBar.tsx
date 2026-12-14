import React from 'react';
import { View, TextInput } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../../../constants/theme';

export default function ServiceSearchBar() {
  return (
    <View>
      <Ionicons
        name="search-outline"
        size={20}
        color={COLORS.primary}
      />

      <TextInput
        placeholder="Search for a service"
        placeholderTextColor={COLORS.textSecondary}
        accessibilityLabel="Search for a service"
      />
    </View>
  );
}