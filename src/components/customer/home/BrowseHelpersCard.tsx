import React from 'react';
import { styles } from '../../../styles/customer/browseHelpersCard.styles';
import { COLORS } from '../../../constants/theme';
import {
  Pressable,
  Text,
  View,
} from 'react-native';

import Ionicons from '@expo/vector-icons/Ionicons';

import AppCard from '../../common/AppCard';
interface BrowseHelpersCardProps {
  onPress: () => void;
}

export default function BrowseHelpersCard({
  onPress,
}: BrowseHelpersCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Browse helpers"
    >
      <AppCard
        style={styles.card}
        padding={12}
        bordered
        elevated={false}
      >
        <View style={styles.iconContainer}>
          <Ionicons
            name="people-outline"
            size={22}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Browse helpers
          </Text>

          <Text style={styles.description}>
            Explore helper profiles and reviews.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color={COLORS.primary}
        />
      </AppCard>
    </Pressable>
  );
}