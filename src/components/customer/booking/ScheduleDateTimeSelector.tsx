import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getScheduleTimeError,
  MAX_SCHEDULE_DAYS,
  type ScheduleWindow,
} from '../../../utils/scheduledFulfilment';
import {
  buildScheduleDateOptions,
  format12HourTime,
  formatScheduleSummary,
  parseTimeParts,
  to24HourTime,
  type TimePeriod,
} from '../../../utils/scheduleDateTime';

interface ScheduleDateTimeSelectorProps {
  scheduledDate: string;
  scheduledTime: string;
  onSelectDate: (dateStr: string) => void;
  onSelectTime: (timeStr: string) => void;
  nowMs: number;
  scheduleWindow?: ScheduleWindow;
}

const HOURS_12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);

export function ScheduleDateTimeSelector({
  scheduledDate,
  scheduledTime,
  onSelectDate,
  onSelectTime,
  nowMs,
  scheduleWindow,
}: ScheduleDateTimeSelectorProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [draftHour, setDraftHour] = useState(9);
  const [draftMinute, setDraftMinute] = useState(0);
  const [draftPeriod, setDraftPeriod] = useState<TimePeriod>('AM');

  const maxDays = scheduleWindow
    ? Math.max(1, Math.ceil(scheduleWindow.maxAheadMs / 86400000))
    : MAX_SCHEDULE_DAYS;
  const dateOptions = useMemo(
    () => buildScheduleDateOptions(nowMs, maxDays),
    [nowMs, maxDays]
  );
  const summary = useMemo(
    () => formatScheduleSummary(scheduledDate, scheduledTime),
    [scheduledDate, scheduledTime]
  );

  const openPicker = () => {
    const parsed = parseTimeParts(scheduledTime);
    setDraftHour(parsed.hour12);
    setDraftMinute(parsed.minute);
    setDraftPeriod(parsed.period);
    setModalVisible(true);
  };

  const draftTime24 = to24HourTime(draftHour, draftMinute, draftPeriod);
  const draftValidationError = useMemo(() => {
    if (!scheduledDate) return '';
    const slotDate = new Date(`${scheduledDate}T${draftTime24}:00`);
    if (Number.isNaN(slotDate.getTime())) return 'Select a valid time.';
    return getScheduleTimeError(slotDate.getTime(), nowMs, scheduleWindow) ?? '';
  }, [scheduledDate, draftTime24, nowMs, scheduleWindow]);

  const handleConfirm = () => {
    if (draftValidationError) return;
    onSelectTime(draftTime24);
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Selected schedule</Text>
        <Text style={styles.summaryValue}>{summary}</Text>
      </View>

      <Text style={styles.sectionLabel}>Select Date</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dateRow}
      >
        {dateOptions.map((opt) => {
          const isSelected = opt.dateStr === scheduledDate;
          return (
            <Pressable
              key={opt.dateStr}
              onPress={() => onSelectDate(opt.dateStr)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Select ${opt.weekday} ${opt.month} ${opt.day}`}
              style={[
                styles.dateCard,
                isSelected ? styles.dateCardSelected : styles.dateCardUnselected,
              ]}
            >
              <Text
                style={[
                  styles.dateWeekday,
                  isSelected && styles.dateTextSelected,
                ]}
              >
                {opt.weekday}
              </Text>
              <Text
                style={[styles.dateDay, isSelected && styles.dateTextSelected]}
              >
                {opt.day}
              </Text>
              <Text
                style={[
                  styles.dateMonth,
                  isSelected && styles.dateTextSelected,
                ]}
              >
                {opt.month}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={styles.sectionLabel}>Preferred service time</Text>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel="Preferred service time"
        style={styles.timeField}
      >
        <View style={styles.timeFieldLeft}>
          <Ionicons name="time-outline" size={18} color="#151629" />
          <Text
            style={[
              styles.timeFieldText,
              !scheduledTime && styles.timeFieldPlaceholder,
            ]}
          >
            {format12HourTime(scheduledTime)}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={18} color="#5F667A" />
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setModalVisible(false)}
        >
          <Pressable
            style={styles.sheet}
            onPress={(e) => e.stopPropagation?.()}
          >
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Time</Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close time picker"
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={18} color="#151629" />
              </Pressable>
            </View>

            <View style={styles.pickerColumns}>
              <View style={styles.column}>
                <Text style={styles.columnLabel}>Hour</Text>
                <ScrollView
                  style={styles.wheelList}
                  showsVerticalScrollIndicator={false}
                >
                  {HOURS_12.map((h) => {
                    const active = h === draftHour;
                    return (
                      <Pressable
                        key={h}
                        onPress={() => setDraftHour(h)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[styles.wheelItem, active && styles.wheelItemActive]}
                      >
                        <Text
                          style={[
                            styles.wheelText,
                            active && styles.wheelTextActive,
                          ]}
                        >
                          {String(h).padStart(2, '0')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.column}>
                <Text style={styles.columnLabel}>Min</Text>
                <ScrollView
                  style={styles.wheelList}
                  showsVerticalScrollIndicator={false}
                >
                  {MINUTES_60.map((m) => {
                    const active = m === draftMinute;
                    return (
                      <Pressable
                        key={m}
                        onPress={() => setDraftMinute(m)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[styles.wheelItem, active && styles.wheelItemActive]}
                      >
                        <Text
                          style={[
                            styles.wheelText,
                            active && styles.wheelTextActive,
                          ]}
                        >
                          {String(m).padStart(2, '0')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={styles.column}>
                <Text style={styles.columnLabel}>AM/PM</Text>
                <View style={styles.periodList}>
                  {(['AM', 'PM'] as TimePeriod[]).map((p) => {
                    const active = p === draftPeriod;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => setDraftPeriod(p)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        style={[styles.wheelItem, active && styles.wheelItemActive]}
                      >
                        <Text
                          style={[
                            styles.wheelText,
                            active && styles.wheelTextActive,
                          ]}
                        >
                          {p}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {draftValidationError ? (
              <Text style={styles.errorText}>{draftValidationError}</Text>
            ) : null}

            <View style={styles.sheetActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                accessibilityRole="button"
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirm}
                disabled={Boolean(draftValidationError)}
                accessibilityRole="button"
                accessibilityState={{ disabled: Boolean(draftValidationError) }}
                style={[
                  styles.confirmBtn,
                  Boolean(draftValidationError) && styles.confirmBtnDisabled,
                ]}
              >
                <Text style={styles.confirmBtnText}>Confirm Time</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  summaryCard: {
    backgroundColor: '#FFF8DF',
    borderColor: '#FFC619',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5F667A',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#151629',
  },
  dateRow: {
    gap: 8,
    paddingVertical: 2,
  },
  dateCard: {
    width: 64,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCardSelected: {
    backgroundColor: '#FFF2C2',
    borderColor: '#FFC619',
  },
  dateCardUnselected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E4EC',
  },
  dateWeekday: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5F667A',
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '700',
    color: '#151629',
    marginVertical: 2,
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '500',
    color: '#5F667A',
  },
  dateTextSelected: {
    color: '#151629',
  },
  timeField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E4EC',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  timeFieldLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timeFieldText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#151629',
  },
  timeFieldPlaceholder: {
    color: '#5F667A',
    fontWeight: '500',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(21, 22, 41, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#151629',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerColumns: {
    flexDirection: 'row',
    gap: 10,
  },
  column: {
    flex: 1,
    gap: 6,
  },
  columnLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5F667A',
    textAlign: 'center',
  },
  wheelList: {
    maxHeight: 180,
    backgroundColor: '#F1F2F6',
    borderRadius: 12,
    padding: 4,
  },
  periodList: {
    backgroundColor: '#F1F2F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  wheelItem: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  wheelItemActive: {
    backgroundColor: '#FFF2C2',
    borderColor: '#FFC619',
    borderWidth: 1,
  },
  wheelText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#5F667A',
  },
  wheelTextActive: {
    color: '#151629',
    fontWeight: '700',
  },
  errorText: {
    fontSize: 12,
    color: '#C62828',
    textAlign: 'center',
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#151629',
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FFC619',
    alignItems: 'center',
  },
  confirmBtnDisabled: {
    backgroundColor: '#E2E4EC',
  },
  confirmBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },
});
