import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';

import AppButton from '../HelperButton';
import AppCard from '../HelperCard';
import AppTextInput from '../HelperTextInput';
import { Loading, Message, styles } from './shared';
import { helperService } from '../../../services/helperService';
import type { ServiceArea, ServiceAreaInput } from '../../../types/scheduled';
import { parseApiError } from '../../../utils/apiError';
import { formatScheduledAt } from '../../../utils/formatScheduledAt';
import { platformAlert } from '../../../utils/platformAlert';
import { getScheduledErrorMessage, getServiceAreaError } from '../../../utils/scheduledFulfilment';

const toInput = (area: ServiceArea): ServiceAreaInput => ({
  latitude: area.latitude,
  longitude: area.longitude,
  radius_meters: area.radius_meters,
  valid_from: area.valid_from,
  valid_until: area.valid_until,
  active: area.active,
});

export default function CoverageTab() {
  const [areas, setAreas] = useState<ServiceAreaInput[] | null>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [radiusKm, setRadiusKm] = useState('5');
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const load = useCallback(async () => {
    try {
      setAreas((await helperService.getServiceAreas()).map(toInput));
      setDirty(false);
      setError('');
    } catch (err) {
      setError(getScheduledErrorMessage(parseApiError(err)));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const fillWithMyLocation = async () => {
    setIsLocating(true);
    setFormError('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        setFormError('Allow location access, or type the centre below.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({});
      setLatitude(coords.latitude.toFixed(6));
      setLongitude(coords.longitude.toFixed(6));
    } catch {
      setFormError('Could not get your location. Type the centre below.');
    } finally {
      setIsLocating(false);
    }
  };

  const addArea = () => {
    const area: ServiceAreaInput = {
      latitude: latitude.trim() ? Number(latitude) : NaN,
      longitude: longitude.trim() ? Number(longitude) : NaN,
      radius_meters: Math.round(Number(radiusKm) * 1000),
      valid_from: new Date().toISOString(),
      valid_until: null,
      active: true,
    };
    const problem = getServiceAreaError(area);
    if (problem || (areas?.length ?? 0) >= 100) {
      setFormError(problem ?? 'You can save up to 100 areas.');
      return;
    }
    setFormError('');
    setAreas([...(areas ?? []), area]);
    setDirty(true);
  };

  const save = async () => {
    if (!areas || isSaving) return;
    setIsSaving(true);
    try {
      setAreas((await helperService.saveServiceAreas(areas)).map(toInput));
      setDirty(false);
      platformAlert.success('Coverage saved', 'Your service areas are updated.');
    } catch (err) {
      const parsed = parseApiError(err);
      platformAlert.error('Coverage not saved', getScheduledErrorMessage(parsed));
      // The server kept the old coverage, so show it again.
      if (parsed.code === 'SERVICE_AREA_CONFLICT') await load();
    } finally {
      setIsSaving(false);
    }
  };

  if (!areas) {
    return error ? <Message text={error} onRetry={() => void load()} /> : <Loading />;
  }

  return (
    <View style={styles.list}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {areas.length === 0 ? <Message text="No service areas saved for future jobs." /> : null}
      {areas.map((area, index) => (
        <AppCard key={`${area.latitude},${area.longitude},${index}`}>
          <Text style={styles.title}>{area.radius_meters / 1000} km radius</Text>
          <Text style={styles.meta}>
            Centre {area.latitude}, {area.longitude}
          </Text>
          <Text style={styles.meta}>
            From {formatScheduledAt(area.valid_from) ?? '—'} ·{' '}
            {area.valid_until ? `until ${formatScheduledAt(area.valid_until)}` : 'no end'}
            {area.active ? '' : ' · inactive'}
          </Text>
          <AppButton
            title="Remove"
            variant="outline"
            size="small"
            disabled={isSaving}
            onPress={() => {
              setAreas(areas.filter((_, i) => i !== index));
              setDirty(true);
            }}
          />
        </AppCard>
      ))}

      <AppCard>
        <Text style={styles.title}>Add an area</Text>
        <View style={styles.actions}>
          <AppButton
            title="Use my current location"
            variant="outline"
            loading={isLocating}
            onPress={() => void fillWithMyLocation()}
            fullWidth
          />
          <AppTextInput label="Latitude" value={latitude} onChangeText={setLatitude} keyboardType="numbers-and-punctuation" />
          <AppTextInput label="Longitude" value={longitude} onChangeText={setLongitude} keyboardType="numbers-and-punctuation" />
          <AppTextInput label="Radius (km)" value={radiusKm} onChangeText={setRadiusKm} keyboardType="decimal-pad" />
          {formError ? <Text style={styles.error}>{formError}</Text> : null}
          <AppButton title="Add area" variant="outline" onPress={addArea} disabled={isSaving} fullWidth />
        </View>
      </AppCard>

      {dirty ? <Text style={styles.meta}>You have unsaved changes.</Text> : null}
      <AppButton
        title="Save coverage"
        onPress={() => void save()}
        loading={isSaving}
        disabled={!dirty || isSaving}
        fullWidth
      />
    </View>
  );
}
