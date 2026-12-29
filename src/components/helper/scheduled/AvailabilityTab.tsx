import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import AppTextInput from '../HelperTextInput';
import { Loading, Message, styles } from './shared';
import { helperService } from '../../../services/helperService';
import type { HelperAvailabilityPreferences, HelperAvailabilityWindow } from '../../../types/helper';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import { getScheduledErrorMessage, indiaDateTimeToIso } from '../../../utils/scheduledFulfilment';

const ZONE = 'Asia/Kolkata';

const formatIndia = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    timeZone: ZONE,
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

export default function AvailabilityTab() {
  const [saved, setSaved] = useState<HelperAvailabilityPreferences | null>(null);
  const [windows, setWindows] = useState<HelperAvailabilityWindow[]>([]);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [date, setDate] = useState('');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('18:00');
  const [isSaving, setIsSaving] = useState(false);

  const apply = (preferences: HelperAvailabilityPreferences) => {
    setSaved(preferences);
    setWindows(preferences.windows);
    setDirty(false);
    setError('');
  };

  const load = useCallback(async () => {
    try {
      apply(await helperService.getAvailabilityWindows());
    } catch (err) {
      setError(getScheduledErrorMessage(parseApiError(err)));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const addWindow = () => {
    const startsAt = indiaDateTimeToIso(date, start);
    const endsAt = indiaDateTimeToIso(date, end);
    if (!startsAt || !endsAt) {
      setFormError('Enter the date as YYYY-MM-DD and times as HH:MM.');
      return;
    }
    if (endsAt <= startsAt || Date.parse(endsAt) <= Date.now()) {
      setFormError('The end time must be after the start time and in the future.');
      return;
    }
    setFormError('');
    setWindows([...windows, { starts_at: startsAt, ends_at: endsAt, zone_id: ZONE }]);
    setDirty(true);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      apply(await helperService.saveAvailabilityWindows(windows));
      platformAlert.success('Availability saved', 'Your preferences are updated.');
    } catch (err) {
      platformAlert.error('Availability not saved', getScheduledErrorMessage(parseApiError(err)));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = () => {
    if (windows.length > 0) {
      void save();
      return;
    }
    platformAlert.confirm(
      'Save with no time ranges?',
      'You will be marked unavailable for all future scheduled work.',
      () => void save(),
      { confirmLabel: 'Mark unavailable' }
    );
  };

  if (!saved) {
    return error ? <Message text={error} onRetry={() => void load()} /> : <Loading />;
  }

  return (
    <View style={styles.list}>
      <Message
        text={
          !saved.availability_configured
            ? 'Not configured: you can be offered future jobs at any time.'
            : saved.windows.length === 0
              ? 'Configured: you are unavailable for future jobs.'
              : 'Configured: future jobs are offered inside your saved times.'
        }
      />
      {windows.map((window, index) => (
        <AppCard key={`${window.starts_at}-${index}`}>
          <Text style={styles.meta}>
            {formatIndia(window.starts_at)} to {formatIndia(window.ends_at)} IST
          </Text>
          <AppButton
            title="Remove"
            variant="outline"
            size="small"
            disabled={isSaving}
            onPress={() => {
              setWindows(windows.filter((_, i) => i !== index));
              setDirty(true);
            }}
          />
        </AppCard>
      ))}

      <AppCard>
        <Text style={styles.title}>Add a working time (IST)</Text>
        <View style={styles.actions}>
          <AppTextInput label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
          <AppTextInput label="From (HH:MM)" value={start} onChangeText={setStart} />
          <AppTextInput label="To (HH:MM)" value={end} onChangeText={setEnd} />
          {formError ? <Text style={styles.error}>{formError}</Text> : null}
          <AppButton title="Add time" variant="outline" onPress={addWindow} disabled={isSaving} fullWidth />
        </View>
      </AppCard>

      {dirty ? <Text style={styles.meta}>You have unsaved changes.</Text> : null}
      <AppButton
        title="Save availability"
        onPress={handleSave}
        loading={isSaving}
        // An unset helper may deliberately save an empty list to become unavailable.
        disabled={isSaving || (!dirty && saved.availability_configured)}
        fullWidth
      />
    </View>
  );
}
