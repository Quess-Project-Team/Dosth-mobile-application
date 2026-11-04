import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';

import { useAuth } from '../../../context/authContext';
import { COLORS, SPACING, FONT_SIZE } from '../../../constants/theme';

import HelperHeader from '../../../components/helper/HelperHeader';
import KycStatusCard from '../../../components/helper/KycStatusCard';
import AvailabilityCard from '../../../components/helper/AvailabilityCard';
import ServiceCategoriesCard from '../../../components/helper/ServiceCategoriesCard';
import ActiveJobCard from '../../../components/helper/ActiveJobCard';
import EarningsCard from '../../../components/helper/EarningsCard';

export default function HelperHomeScreen() {
  const { user } = useAuth();

  const [isOnline, setIsOnline] = useState(false);

  // Placeholder data until backend integration
  const serviceCategories: string[] = [];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <HelperHeader name={user?.name} />

      <KycStatusCard />

      <AvailabilityCard
        isOnline={isOnline}
        onToggle={setIsOnline}
      />

      <ServiceCategoriesCard
        categories={serviceCategories}
      />

      <ActiveJobCard />

      <EarningsCard />

      <Text style={styles.footer}>
        DOSTH • Helper Dashboard
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },

  footer: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    textAlign: 'center',
    marginTop: SPACING.xl,
  },
});