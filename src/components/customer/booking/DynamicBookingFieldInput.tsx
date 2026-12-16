import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type {
  BookingFieldValue,
  DynamicBookingField,
} from '../../../types/dynamicBooking';

interface DynamicBookingFieldInputProps {
  field: DynamicBookingField;
  value: BookingFieldValue;
  onChange: (value: BookingFieldValue) => void;
  disabled?: boolean;
  error?: string;
}

interface NumericFieldInputProps {
  label: string;
  value: BookingFieldValue;
  onChange: (value: BookingFieldValue) => void;
  disabled: boolean;
}

function NumericFieldInput({
  label,
  value,
  onChange,
  disabled,
}: NumericFieldInputProps) {
  const [text, setText] = React.useState(
    typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : ''
  );

  return (
    <TextInput
      style={[
        styles.input,
        disabled && styles.disabled,
      ]}
      value={text}
      editable={!disabled}
      keyboardType="decimal-pad"
      accessibilityLabel={label}
      placeholder="Enter a number"
      placeholderTextColor="#81798D"
      onChangeText={nextText => {
        setText(nextText);

        const normalized = nextText.trim();

        if (
          !/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized)
        ) {
          onChange(null);
          return;
        }

        const number = Number(normalized);

        onChange(
          Number.isFinite(number)
            ? number
            : null
        );
      }}
    />
  );
}

export default function DynamicBookingFieldInput({
  field,
  value,
  onChange,
  disabled = false,
  error,
}: DynamicBookingFieldInputProps) {
  const renderOption = (
    optionValue: string | boolean,
    optionLabel: string,
    selected: boolean,
    onPress: () => void,
    multiple = false
  ) => (
    <Pressable
      key={String(optionValue)}
      accessibilityRole={
        multiple ? 'checkbox' : 'radio'
      }
      accessibilityLabel={
        `${field.label}: ${optionLabel}`
      }
      accessibilityState={{
        checked: selected,
        disabled,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        selected && styles.selectedOption,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {multiple ? (
        <View
          style={[
            styles.checkbox,
            selected && styles.selectedCheckbox,
          ]}
        >
          {selected ? (
            <Text style={styles.checkmark}>✓</Text>
          ) : null}
        </View>
      ) : null}

      <Text
        style={[
          styles.optionText,
          selected && styles.selectedOptionText,
        ]}
      >
        {optionLabel}
      </Text>
    </Pressable>
  );

  const renderInput = () => {
    switch (field.type) {
      case 'TEXT':
      case 'TEXTAREA':
        return (
          <TextInput
            style={[
              styles.input,
              field.type === 'TEXTAREA' &&
                styles.multilineInput,
              disabled && styles.disabled,
              error && styles.invalidInput,
            ]}
            value={
              typeof value === 'string'
                ? value
                : ''
            }
            onChangeText={onChange}
            placeholder={
              field.placeholder ??
              `Enter ${field.label.toLowerCase()}`
            }
            placeholderTextColor="#81798D"
            multiline={field.type === 'TEXTAREA'}
            maxLength={field.maxLength}
            editable={!disabled}
            accessibilityLabel={field.label}
          />
        );

      case 'NUMBER':
        return (
          <View>
            <NumericFieldInput
              label={field.label}
              value={value}
              onChange={onChange}
              disabled={disabled}
            />

            {field.minimum !== undefined ||
            field.maximum !== undefined ||
            field.step !== undefined ? (
              <View style={styles.numericHints}>
                {field.minimum !== undefined ? (
                  <Text style={styles.hint}>
                    Minimum: {field.minimum}
                  </Text>
                ) : null}

                {field.maximum !== undefined ? (
                  <Text style={styles.hint}>
                    Maximum: {field.maximum}
                  </Text>
                ) : null}

                {field.step !== undefined ? (
                  <Text style={styles.hint}>
                    Increment: {field.step}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        );

      case 'SELECT':
        return (
          <View style={styles.options}>
            {field.options.map(option =>
              renderOption(
                option.value,
                option.label,
                value === option.value,
                () => onChange(
                  !field.required &&
                  value === option.value
                    ? null
                    : option.value
                )
              )
            )}
          </View>
        );

      case 'MULTI_SELECT': {
        const selectedValues = Array.isArray(value)
          ? value
          : [];

        return (
          <View style={styles.options}>
            {field.options.map(option =>
              renderOption(
                option.value,
                option.label,
                selectedValues.includes(option.value),
                () => {
                  const nextValues =
                    selectedValues.includes(option.value)
                      ? selectedValues.filter(
                          item => item !== option.value
                        )
                      : [...selectedValues, option.value];

                  onChange(nextValues);
                },
                true
              )
            )}
          </View>
        );
      }

      case 'BOOLEAN':
        return (
          <View style={styles.options}>
            {renderOption(
              true,
              'Yes',
              value === true,
              () => onChange(
                !field.required && value === true
                  ? null
                  : true
              )
            )}

            {renderOption(
              false,
              'No',
              value === false,
              () => onChange(
                !field.required && value === false
                  ? null
                  : false
              )
            )}
          </View>
        );

      default:
        return (
          <Text style={styles.error}>
            Unsupported service input.
          </Text>
        );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {field.label}

        {field.required ? (
          <Text style={styles.required}> *</Text>
        ) : null}
      </Text>

      {field.description ? (
        <Text style={styles.description}>
          {field.description}
        </Text>
      ) : null}

      {renderInput()}

      {error ? (
        <Text
          style={styles.error}
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 18,
    gap: 8,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#392276',
  },

  required: {
    color: '#B42318',
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6B6478',
  },

  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#CBBBEA',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#392276',
  },

  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  invalidInput: {
    borderColor: '#B42318',
  },

  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  option: {
    minHeight: 48,
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#CBBBEA',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  selectedOption: {
    backgroundColor: '#392276',
    borderColor: '#392276',
  },

  optionText: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#392276',
  },

  selectedOptionText: {
    color: '#FFFFFF',
  },

  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#CBBBEA',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedCheckbox: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },

  checkmark: {
    color: '#392276',
    fontSize: 14,
    fontWeight: '700',
  },

  numericHints: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 6,
  },

  hint: {
    fontSize: 11,
    color: '#6B6478',
  },

  disabled: {
    opacity: 0.45,
  },

  pressed: {
    opacity: 0.75,
  },

  error: {
    fontSize: 12,
    lineHeight: 17,
    color: '#B42318',
  },
});