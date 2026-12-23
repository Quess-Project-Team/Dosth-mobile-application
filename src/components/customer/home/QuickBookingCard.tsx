import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../../../styles/customer/quickBookingCard.styles';
import AppButton from '../../common/AppButton';
interface QuickBookingCardProps {
  onBookNowPress: () => void;
}

export default function QuickBookingCard({
  onBookNowPress,
}: QuickBookingCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Need someone now?
      </Text>

      <Text style={styles.description}>
        Find a verified helper nearby.
        Review the service details before booking.
      </Text>

      <AppButton
        title="Book now"
        onPress={onBookNowPress}
        variant="outline"
        size="medium"
        fullWidth
        style={styles.bookButton}
        textColor="#392276"
      />
    </View>
  );
}