import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import {
  formatDuration,
  getScheduleTimeError,
  type ScheduleWindow,
} from '../../../utils/scheduledFulfilment';
import { BORDER_RADIUS, COLORS, SPACING } from '../../../constants/theme';

type Props = {
  mode: 'NOW' | 'SCHEDULE';
  date: string;
  time: string;
  nowMs: number;
  window: ScheduleWindow;
  onModeChange: (mode: 'NOW' | 'SCHEDULE') => void;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
};

const pad = (value: number) => String(value).padStart(2, '0');
const toDateText = (value: Date) =>
  `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;

/** Now or Later choice, with the date and time of a later booking. */
export default function ScheduleFields({
  mode,
  date,
  time,
  nowMs,
  window,
  onModeChange,
  onDateChange,
  onTimeChange,
}: Props) {
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const latest = new Date(nowMs + window.maxAheadMs);
  const error =
    date && time
      ? getScheduleTimeError(new Date(`${date}T${time}:00`).getTime(), nowMs, window)
      : null;

  const webInput = (type: 'date' | 'time', value: string, onChange: (value: string) => void) =>
    React.createElement('input', {
      type,
      value,
      ...(type === 'date' ? { min: toDateText(new Date(nowMs)), max: toDateText(latest) } : {}),
      'aria-label': `Booking ${type}`,
      onChange: (event: { target: { value: string } }) => onChange(event.target.value),
      style: {
        color: COLORS.text,
        fontSize: 14,
        border: 'none',
        outline: 'none',
        backgroundColor: 'transparent',
        width: '100%',
      },
    });

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {(['NOW', 'SCHEDULE'] as const).map((option) => (
          <Pressable
            key={option}
            style={[styles.choice, mode === option && styles.selected]}
            onPress={() => onModeChange(option)}
            accessibilityRole="radio"
            accessibilityState={{ checked: mode === option }}
          >
            <Text style={styles.choiceText}>{option === 'NOW' ? 'Now' : 'Later'}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'SCHEDULE' ? (
        <>
          <View style={styles.row}>
            {Platform.OS === 'web' ? (
              <>
                <View style={styles.input}>{webInput('date', date, onDateChange)}</View>
                <View style={styles.input}>{webInput('time', time, onTimeChange)}</View>
              </>
            ) : (
              <>
                <Pressable
                  style={styles.input}
                  onPress={() => setPicker('date')}
                  accessibilityRole="button"
                  accessibilityLabel="Select booking date"
                >
                  <Text style={styles.inputText}>{date || 'Select date'}</Text>
                </Pressable>
                <Pressable
                  style={styles.input}
                  onPress={() => setPicker('time')}
                  accessibilityRole="button"
                  accessibilityLabel="Select booking time"
                >
                  <Text style={styles.inputText}>{time || 'Select time'}</Text>
                </Pressable>
              </>
            )}
          </View>
          {picker ? (
            <DateTimePicker
              value={date ? new Date(`${date}T${time || '00:00'}:00`) : new Date(nowMs)}
              mode={picker}
              is24Hour
              {...(picker === 'date'
                ? { minimumDate: new Date(nowMs), maximumDate: latest }
                : {})}
              onChange={(event, selected) => {
                setPicker(null);
                if (event.type === 'dismissed' || !selected) return;
                if (picker === 'date') onDateChange(toDateText(selected));
                else onTimeChange(`${pad(selected.getHours())}:${pad(selected.getMinutes())}`);
              }}
            />
          ) : null}
          <Text style={[styles.hint, error ? styles.error : null]} accessibilityLiveRegion="polite">
            {error ??
              `Choose ${formatDuration(window.minLeadMs)} to ${formatDuration(window.maxAheadMs)} ahead.`}
          </Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm, marginBottom: SPACING.sm },
  row: { flexDirection: 'row', gap: SPACING.sm },
  choice: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selected: { borderColor: '#FFC619', backgroundColor: '#FFF2C2' },
  choiceText: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  input: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputText: { color: COLORS.text, fontSize: 14 },
  hint: { color: COLORS.textSecondary, fontSize: 12 },
  error: { color: COLORS.error },
});
