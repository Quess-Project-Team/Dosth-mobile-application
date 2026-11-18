import React from 'react';
import { styles } from '../../../styles/customer/serviceCard.styles';
import { COLORS } from '../../../constants/theme';
import {
  Pressable,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import AppCard from '../../common/AppCard';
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