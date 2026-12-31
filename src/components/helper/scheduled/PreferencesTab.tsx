import { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import TimeField from './TimeField';
import { Loading, Message, styles as shared } from './shared';
import { helperService } from '../../../services/helperService';
import { getAddressLine } from '../../../services/mapsService';
import type { HelperAvailabilityPreferences } from '../../../types/helper';
import type { ServiceArea, ServiceAreaInput } from '../../../types/scheduled';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import { getScheduledErrorMessage, getServiceAreaError } from '../../../utils/scheduledFulfilment';
import {
  buildWeeklyWindows,
  DEFAULT_PATTERN,
  getActiveArea,
  getFutureWindows,
  getPatternError,
  isWeeklySchedule,
  RADIUS_OPTIONS_KM,
  readWeeklyPattern,
  type WeeklyPattern,
} from '../../../utils/workPreferences';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { BORDER_RADIUS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';

// Monday first, as the helper reads a week.
const WEEK = [
  { day: 1, short: 'Mon' },
  { day: 2, short: 'Tue' },
  { day: 3, short: 'Wed' },
  { day: 4, short: 'Thu' },
  { day: 5, short: 'Fri' },
  { day: 6, short: 'Sat' },
  { day: 0, short: 'Sun' },
];

type Place = { latitude: number; longitude: number; address: string | null };

type Saved = {
  availability: HelperAvailabilityPreferences;
  areas: ServiceArea[];
  /** How many individually entered times a save would replace. */
  customTimes: number;
};

export default function PreferencesTab() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [accepting, setAccepting] = useState(true);
  const [pattern, setPattern] = useState<WeeklyPattern>(DEFAULT_PATTERN);
  const [place, setPlace] = useState<Place | null>(null);
  const [radius, setRadius] = useState(5000);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const [availability, areas] = await Promise.all([
        helperService.getAvailabilityWindows(),
        helperService.getServiceAreas(),
      ]);
      const now = Date.now();
      const area = getActiveArea(areas, now);
      const address = area ? await getAddressLine(area.latitude, area.longitude) : null;
      if (request !== requestRef.current) return;

      const future = getFutureWindows(availability.windows, now);
      setSaved({
        availability,
        areas,
        customTimes: isWeeklySchedule(future, now) ? 0 : future.length,
      });
      setAccepting(!availability.availability_configured || future.length > 0);
      setPattern(readWeeklyPattern(future, now) ?? DEFAULT_PATTERN);
      setPlace(area ? { latitude: area.latitude, longitude: area.longitude, address } : null);
      setRadius(area?.radius_meters ?? 5000);
      setError('');
    } catch (err) {
      if (request === requestRef.current) setError(getScheduledErrorMessage(parseApiError(err)));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const fillCurrentLocation = async () => {
    setIsLocating(true);
    setFormError('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setFormError('Allow location access to set your work location.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const address = await getAddressLine(coords.latitude, coords.longitude);
      if (!address) {
        setFormError('Could not find the address of your location. Please try again.');
        return;
      }
      setPlace({ latitude: coords.latitude, longitude: coords.longitude, address });
    } catch {
      setFormError('Could not get your location. Check that GPS is on and try again.');
    } finally {
      setIsLocating(false);
    }
  };

  const save = async (area: ServiceAreaInput | null) => {
    setIsSaving(true);
    try {
      // Area first: if the server keeps the old coverage, the times are not changed either.
      if (area) await helperService.saveServiceAreas([area]);
      await helperService.saveAvailabilityWindows(
        accepting ? buildWeeklyWindows(pattern, Date.now()) : []
      );
      platformAlert.success(
        'Preferences saved',
        accepting ? 'You can now get scheduled jobs.' : 'Scheduled jobs are switched off.'
      );
    } catch (err) {
      platformAlert.error('Preferences not saved', getScheduledErrorMessage(parseApiError(err)));
    } finally {
      await load();
      setIsSaving(false);
    }
  };

  const handleSave = () => {
    if (!saved) return;
    setFormError('');

    if (!accepting) {
      platformAlert.confirm(
        'Stop scheduled jobs?',
        'You will not be offered new advance bookings. Jobs you accepted stay with you.',
        () => void save(null),
        { confirmLabel: 'Switch off' }
      );
      return;
    }

    const problem =
      getPatternError(pattern) ??
      (place ? null : 'Set your work location first.');
    if (problem || !place) {
      setFormError(problem ?? '');
      return;
    }

    const current = getActiveArea(saved.areas, Date.now());
    const unchanged =
      current &&
      current.latitude === place.latitude &&
      current.longitude === place.longitude &&
      current.radius_meters === radius;
    const area: ServiceAreaInput | null = unchanged
      ? null
      : {
          latitude: place.latitude,
          longitude: place.longitude,
          radius_meters: radius,
          valid_from: new Date().toISOString(),
          valid_until: null,
          active: true,
        };
    const areaProblem = area ? getServiceAreaError(area) : null;
    if (areaProblem) {
      setFormError(areaProblem);
      return;
    }

    const replaced = [
      area && saved.areas.length > 1 ? `${saved.areas.length} saved work areas` : '',
      saved.customTimes > 0 ? `${saved.customTimes} individually added times` : '',
    ].filter(Boolean);
    if (replaced.length > 0) {
      platformAlert.confirm(
        'Replace saved settings?',
        `This replaces your ${replaced.join(' and ')}.`,
        () => void save(area),
        { confirmLabel: 'Replace' }
      );
      return;
    }
    void save(area);
  };

  if (!saved) {
    return error ? <Message text={error} onRetry={() => void load()} /> : <Loading />;
  }

  return (
    <AppCard>
      <View style={styles.content}>
        {error ? <Text style={shared.error}>{error}</Text> : null}
        <Text style={shared.title}>My work preferences</Text>

        <View style={styles.toggleRow}>
          <View style={styles.flex}>
            <Text style={styles.heading}>Accept scheduled jobs</Text>
            <Text style={shared.meta}>Receive advance service bookings</Text>
          </View>
          <Switch
            value={accepting}
            onValueChange={setAccepting}
            disabled={isSaving}
            trackColor={{ false: COLORS.border, true: COLORS.accent }}
            thumbColor="#FFFFFF"
            // react-native-web colours the "on" thumb separately.
            {...(Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : null)}
            accessibilityLabel="Accept scheduled jobs"
          />
        </View>

        {accepting ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.heading}>My working days</Text>
            <View style={styles.days}>
              {WEEK.map(({ day, short }) => {
                const selected = pattern.days.includes(day);
                return (
                  <Pressable
                    key={day}
                    onPress={() =>
                      setPattern({
                        ...pattern,
                        days: selected
                          ? pattern.days.filter((item) => item !== day)
                          : [...pattern.days, day],
                      })
                    }
                    accessibilityRole="checkbox"
                    accessibilityLabel={short}
                    accessibilityState={{ checked: selected }}
                    style={[styles.day, selected && styles.daySelected]}
                  >
                    <Text style={styles.dayText}>{short}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.heading}>Working hours</Text>
            <View style={styles.hours}>
              <TimeField
                label="From"
                value={pattern.from}
                onChange={(from) => setPattern({ ...pattern, from })}
              />
              <TimeField
                label="Until"
                value={pattern.until}
                onChange={(until) => setPattern({ ...pattern, until })}
              />
            </View>

            <View style={styles.divider} />
            <Text style={styles.heading}>Preferred work location</Text>
            {place ? (
              <View style={styles.address}>
                <Ionicons name="location" size={20} color={COLORS.text} />
                <Text style={[styles.addressText, styles.flex]}>
                  {place.address ?? 'Saved location (address not available right now)'}
                </Text>
              </View>
            ) : (
              <Text style={shared.meta}>No work location set yet.</Text>
            )}
            <AppButton
              title="Use my current location"
              variant="outline"
              loading={isLocating}
              disabled={isSaving}
              onPress={() => void fillCurrentLocation()}
              fullWidth
            />

            <Text style={styles.heading}>How far can you travel?</Text>
            <View style={styles.radiusRow}>
              {RADIUS_OPTIONS_KM.map((km) => {
                const selected = radius === km * 1000;
                return (
                  <Pressable
                    key={km}
                    onPress={() => setRadius(km * 1000)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={styles.radio}
                  >
                    <Ionicons
                      name={selected ? 'radio-button-on' : 'radio-button-off'}
                      size={22}
                      color={selected ? COLORS.accent : COLORS.textSecondary}
                    />
                    <Text style={styles.addressText}>{km} km</Text>
                  </Pressable>
                );
              })}
            </View>
            {RADIUS_OPTIONS_KM.includes(radius / 1000) ? null : (
              <Text style={shared.meta}>Current distance: {radius / 1000} km.</Text>
            )}
          </>
        ) : null}

        {formError ? <Text style={shared.error}>{formError}</Text> : null}
        <AppButton
          title="Save preferences"
          onPress={handleSave}
          loading={isSaving}
          disabled={isSaving || isLocating}
          fullWidth
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  content: { gap: SPACING.md },
  flex: { flex: 1 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  heading: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.bold },
  divider: { height: 1, backgroundColor: COLORS.divider },
  days: { flexDirection: 'row', gap: SPACING.xs },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  daySelected: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  dayText: { color: COLORS.text, fontSize: FONT_SIZE.sm, fontWeight: FONT_WEIGHT.semibold },
  hours: { flexDirection: 'row', gap: SPACING.sm },
  address: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'flex-start' },
  addressText: { color: COLORS.text, fontSize: FONT_SIZE.sm },
  radiusRow: { flexDirection: 'row', gap: SPACING.lg },
  radio: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
});
