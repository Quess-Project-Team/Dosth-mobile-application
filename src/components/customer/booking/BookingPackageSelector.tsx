import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  ServicePackage,
} from '../../../types/dynamicBooking';

interface BookingPackageSelectorProps {
  packages: ServicePackage[];
  selectedPackageId?: string;
  onChange: (packageId: string) => void;
  disabled?: boolean;
  error?: string;
}

export default function BookingPackageSelector({
  packages,
  selectedPackageId,
  onChange,
  disabled = false,
  error,
}: BookingPackageSelectorProps) {
  const activePackages = packages
    .filter(item => item.active)
    .sort((a, b) => {
      const orderA = a.displayOrder ?? 0;
      const orderB = b.displayOrder ?? 0;

      return (
        orderA - orderB ||
        a.id.localeCompare(b.id)
      );
    });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Choose your service package
        <Text style={styles.required}> *</Text>
      </Text>

      <Text style={styles.subtitle}>
        Select the package that meets your requirements.
      </Text>

      {activePackages.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>
            No packages available
          </Text>

          <Text style={styles.subtitle}>
            Service packages are currently unavailable.
          </Text>
        </View>
      ) : (
        <View style={styles.packageList}>
          {activePackages.map(item => {
            const selected =
              selectedPackageId === item.id;

            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityLabel={item.name}
                accessibilityState={{
                  checked: selected,
                  disabled,
                }}
                disabled={disabled}
                onPress={() => onChange(item.id)}
                style={({ pressed }) => [
                  styles.packageCard,
                  selected && styles.selectedCard,
                  disabled && styles.disabledCard,
                  pressed && styles.pressedCard,
                ]}
              >
                <View style={styles.header}>
                  <Text style={styles.packageName}>
                    {item.name}
                  </Text>

                  <View
                    style={[
                      styles.radio,
                      selected && styles.selectedRadio,
                    ]}
                  >
                    {selected ? (
                      <View style={styles.radioDot} />
                    ) : null}
                  </View>
                </View>

                {item.description ? (
                  <Text style={styles.description}>
                    {item.description}
                  </Text>
                ) : null}

                {typeof item.estimatedDurationMinutes ===
                  'number' &&
                Number.isFinite(
                  item.estimatedDurationMinutes
                ) &&
                item.estimatedDurationMinutes > 0 ? (
                  <View style={styles.durationBadge}>
                    <Text style={styles.durationText}>
                      Estimated duration:{' '}
                      {item.estimatedDurationMinutes}
                      {' minutes'}
                    </Text>
                  </View>
                ) : null}

                {item.inclusions &&
                item.inclusions.length > 0 ? (
                  <View style={styles.inclusions}>
                    <Text style={styles.inclusionsTitle}>
                      What is included
                    </Text>

                    {item.inclusions.map(
                      (inclusion, index) => (
                        <View
                          key={`${index}-${inclusion}`}
                          style={styles.inclusionRow}
                        >
                          <Text style={styles.checkmark}>
                            ✓
                          </Text>

                          <Text style={styles.inclusionText}>
                            {inclusion}
                          </Text>
                        </View>
                      )
                    )}
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}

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

  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#151629',
  },

  required: {
    color: '#B42318',
  },

  subtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: '#6B6478',
  },

  packageList: {
    gap: 12,
    marginTop: 4,
  },

  packageCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2D8F1',
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },

  selectedCard: {
    borderColor: '#FFC619',
    backgroundColor: '#FFF2C2',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  packageName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#151629',
  },

  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E4EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  selectedRadio: {
    borderColor: '#FFC619',
  },

  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFC619',
  },

  description: {
    fontSize: 13,
    lineHeight: 19,
    color: '#6B6478',
  },

  durationBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDE6F8',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  durationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#151629',
  },

  inclusions: {
    borderTopWidth: 1,
    borderTopColor: '#E2D8F1',
    paddingTop: 12,
    gap: 8,
  },

  inclusionsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#151629',
  },

  inclusionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },

  checkmark: {
    fontSize: 14,
    fontWeight: '700',
    color: '#238636',
  },

  inclusionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: '#514A60',
  },

  emptyState: {
    borderWidth: 1,
    borderColor: '#E2D8F1',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },

  disabledCard: {
    opacity: 0.45,
  },

  pressedCard: {
    opacity: 0.8,
  },

  error: {
    fontSize: 12,
    lineHeight: 17,
    color: '#B42318',
  },
});