import React from 'react';
import { styles } from '../../../styles/customer/browseHelpersCard.styles';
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
      accessibilityLabel="Rebook a Helper"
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
            color="#6D4DB3"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Rebook a Helper
          </Text>

          <Text style={styles.description}>
            Book your previous helper again.
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color="#6D4DB3"
        />
      </AppCard>
    </Pressable>
  );
}