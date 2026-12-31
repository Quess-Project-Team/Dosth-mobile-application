import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import AppButton from '../HelperButton';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import { BORDER_RADIUS, FONT_SIZE, FONT_WEIGHT, SPACING } from '../../../constants/theme';
import {
  format12HourTime,
  parseTimeParts,
  to24HourTime,
  type TimePeriod,
} from '../../../utils/scheduleDateTime';

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES = [0, 15, 30, 45];
const PERIODS: TimePeriod[] = ['AM', 'PM'];

type Props = { label: string; value: string; onChange: (time: string) => void };

/** Time choice in the same hour, minute and AM/PM sheet as customer booking. */
export default function TimeField({ label, value, onChange }: Props) {
  const [draft, setDraft] = useState<ReturnType<typeof parseTimeParts> | null>(null);

  const column = <T extends number | TimePeriod>(
    title: string,
    options: readonly T[],
    selected: T,
    onSelect: (option: T) => void
  ) => (
    <View style={styles.column}>
      <Text style={styles.label}>{title}</Text>
      <ScrollView style={styles.list}>
        {options.map((option) => (
          <Pressable
            key={option}
            onPress={() => onSelect(option)}
            accessibilityRole="button"
            accessibilityState={{ selected: option === selected }}
            style={[styles.item, option === selected && styles.itemSelected]}
          >
            <Text style={styles.value}>
              {typeof option === 'number' ? String(option).padStart(2, '0') : option}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setDraft(parseTimeParts(value))}
        accessibilityRole="button"
        accessibilityLabel={`${label} ${format12HourTime(value)}`}
        style={styles.input}
      >
        <Text style={styles.value}>{format12HourTime(value)}</Text>
        <Ionicons name="chevron-down" size={18} color={COLORS.textSecondary} />
      </Pressable>

      <Modal visible={draft !== null} transparent animationType="slide" onRequestClose={() => setDraft(null)}>
        <View style={styles.backdrop}>
          {draft ? (
            <View style={styles.sheet}>
              <Text style={styles.title}>{label}: select time</Text>
              <View style={styles.columns}>
                {column('Hour', HOURS, draft.hour12, (hour12) => setDraft({ ...draft, hour12 }))}
                {column('Min', MINUTES, draft.minute, (minute) => setDraft({ ...draft, minute }))}
                {column('AM/PM', PERIODS, draft.period, (period) => setDraft({ ...draft, period }))}
              </View>
              <AppButton
                title="Confirm time"
                onPress={() => {
                  onChange(to24HourTime(draft.hour12, draft.minute, draft.period));
                  setDraft(null);
                }}
                fullWidth
              />
              <AppButton title="Cancel" variant="outline" onPress={() => setDraft(null)} fullWidth />
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, gap: SPACING.xs },
  label: { color: COLORS.textSecondary, fontSize: FONT_SIZE.sm },
  input: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
  },
  value: { color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: FONT_WEIGHT.semibold },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: COLORS.overlay },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  title: { color: COLORS.text, fontSize: FONT_SIZE.lg, fontWeight: FONT_WEIGHT.bold },
  columns: { flexDirection: 'row', gap: SPACING.sm },
  column: { flex: 1, gap: SPACING.xs, alignItems: 'stretch' },
  list: { maxHeight: 180, backgroundColor: COLORS.surfaceSecondary, borderRadius: BORDER_RADIUS.md },
  item: { alignItems: 'center', paddingVertical: SPACING.sm, borderRadius: BORDER_RADIUS.md },
  itemSelected: { backgroundColor: COLORS.accent },
});
