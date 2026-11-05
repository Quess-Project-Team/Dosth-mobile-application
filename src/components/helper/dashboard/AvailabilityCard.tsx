import {
Pressable,
StyleSheet,
Text,
View,
} from 'react-native';

import {
COLORS,
SPACING,
FONT_SIZE,
FONT_WEIGHT,
BORDER_RADIUS,
} from '../../../constants/theme';

import AppButton from '../../common/AppButton';

interface AvailabilityCardProps {
isOnline: boolean;
onToggle: (value: boolean) => void;
}

export default function AvailabilityCard({
isOnline,
onToggle,
}: AvailabilityCardProps) {
return (
  <View style={styles.card}>
    <View style={styles.header}>
      <View style={styles.content}>
        <Text style={styles.title}>
          {isOnline ? 'You are online' : 'You are offline'}
        </Text>
        <Text style={styles.description}>
          {isOnline
            ? 'Sharing your location. Looking for jobs within 3 km.'
            : 'Go online to receive nearby jobs.'}
        </Text>
      </View>

      <Pressable
        onPress={() => onToggle(!isOnline)}
        accessibilityRole="switch"
        accessibilityState={{ checked: isOnline }}
        accessibilityLabel="Availability"
        style={[
          styles.switchTrack,
          isOnline && styles.switchTrackActive,
        ]}
      >
        <View
          style={[
            styles.switchThumb,
            isOnline && styles.switchThumbActive,
          ]}
        />
      </Pressable>
    </View>

    {!isOnline && (
      <AppButton
        title="Go online"
        onPress={() => onToggle(true)}
        variant="primary"
        fullWidth
        style={styles.button}
      />
    )}
  </View>
);
}

const styles = StyleSheet.create({
card: {
backgroundColor: COLORS.surface,
borderWidth: 1,
borderColor: COLORS.border,
borderRadius: BORDER_RADIUS.lg,
padding: SPACING.lg,
},
header: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'space-between',
gap: SPACING.sm,
},
content: {
flex: 1,
},
title: {
color: COLORS.text,
fontSize: FONT_SIZE.lg,
fontWeight: FONT_WEIGHT.semibold,
},
description: {
color: COLORS.textSecondary,
fontSize: FONT_SIZE.sm,
marginTop: SPACING.xxs,
lineHeight: 20,
},
switchTrack: {
width: 65,
height: 40,
borderRadius: BORDER_RADIUS.full,
backgroundColor: '#BFC4BF',
justifyContent: 'center',
padding: 4,
},
switchTrackActive: {
backgroundColor: COLORS.primary,
},
switchThumb: {
width: 32,
height: 32,
borderRadius: BORDER_RADIUS.full,
backgroundColor: COLORS.white,
elevation: 3,
shadowColor: COLORS.black,
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.2,
shadowRadius: 3,
},
switchThumbActive: {
alignSelf: 'flex-end',
},
button: {
marginTop: SPACING.lg,
minHeight: 52,
borderRadius: BORDER_RADIUS.md,
},
});
