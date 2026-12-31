import LazyImage from '../../../components/common/LazyImage';
import React from 'react';
import { styles } from '../../../styles/customer/serviceCard.styles';
import {
  
  Pressable,
  Text,
  View,
} from 'react-native';

import {
  getServiceImage,
  INSTANT_HELP_IMAGES,
} from '../../../constants/serviceImages';

import CatalogServiceImage from './CatalogServiceImage';
import RotatingServiceImage from './RotatingServiceImage';
import Ionicons from '@expo/vector-icons/Ionicons';
import AppCard from '../../common/AppCard';

type ServiceIconName = React.ComponentProps<
  typeof Ionicons
>['name'];

interface ServiceCardProps {
  title: string;
  rate?: string;
  icon: ServiceIconName;
  imageUrl?: string | null;
  onPress: () => void;
}

export default function ServiceCard({
  title,
  rate,
  icon,
  imageUrl,
  onPress,
}: ServiceCardProps) {
  const serviceImage = getServiceImage(title);

  const isInstantHelp = title
    .trim()
    .toLowerCase()
    .includes('emerg');

  const displayTitle = isInstantHelp
    ? 'Instant Help by MyDosth'
    : title;

  const fallbackImage = isInstantHelp ? (
    <RotatingServiceImage
      images={INSTANT_HELP_IMAGES}
      intervalMs={3000}
    />
  ) : serviceImage ? (
    <LazyImage
      source={serviceImage}
      style={styles.serviceImage}
      resizeMode="contain"
      accessible={false}
    />
  ) : (
    <Ionicons
      name={icon}
      size={28}
      color="#6D4DB3"
    />
  );

  return (
    <Pressable
      style={styles.wrapper}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        rate ? `${displayTitle}, ${rate} per hour` : displayTitle
      }
    >
      <AppCard
        style={styles.card}
        padding={8}
        bordered
        elevated={false}
      >
        <View style={styles.iconContainer}>
          <CatalogServiceImage
            imageUrl={imageUrl}
            style={styles.serviceImage}
            fallback={fallbackImage}
          />
        </View>

        <Text
          style={styles.title}
          numberOfLines={isInstantHelp ? 3 : 2}
        >
          {displayTitle}
        </Text>

        {rate ? (
          <Text style={styles.rate}>
            {rate} / hour
          </Text>
        ) : null}
      </AppCard>
    </Pressable>
  );
}