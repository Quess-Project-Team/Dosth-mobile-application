import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { customerBookingService } from '../../../services/customerBookingService';
import { customerProfileService } from '../../../services/customerProfileService';
import type {
  CustomerAddress,
  RebookEligibilityResponse,
} from '../../../types/customer';
import {
  getRebookEligibilityErrorMessage,
  getRebookEligibilityReasonMessages,
} from '../../../utils/rebookEligibility';
import { releaseNavigationFocus } from '../../../utils/navigationFocus';
import CustomerAddressModal from '../address';

interface RebookHelperModalProps {
  visible: boolean;
  helperId: number | null;
  helperName?: string | null;
  initialCategoryId?: number | null;
  initialTaskId?: number | null;
  onClose: () => void;
}

function hasValidCoordinates(address: CustomerAddress | null): address is CustomerAddress {
  return (
    Boolean(address) &&
    typeof address?.latitude === 'number' &&
    typeof address?.longitude === 'number' &&
    Number.isFinite(address.latitude) &&
    Number.isFinite(address.longitude) &&
    address.latitude >= -90 &&
    address.latitude <= 90 &&
    address.longitude >= -180 &&
    address.longitude <= 180
  );
}

export default function RebookHelperModal({
  visible,
  helperId,
  helperName,
  initialCategoryId,
  initialTaskId,
  onClose,
}: RebookHelperModalProps) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<CustomerAddress | null>(null);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

  const [isChecking, setIsChecking] = useState(false);
  const [eligibility, setEligibility] = useState<RebookEligibilityResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const runEligibilityCheck = useCallback(
    async (targetHelperId: number, address: CustomerAddress) => {
      if (!hasValidCoordinates(address)) return;

      const requestId = ++requestIdRef.current;
      setIsChecking(true);
      setEligibility(null);
      setErrorMessage('');
      setSelectedCategoryId(null);
      setSelectedTaskId(null);

      try {
        const result = await customerBookingService.getHelperRebookEligibility(
          targetHelperId,
          address.latitude,
          address.longitude
        );

        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        setEligibility(result);

        if (result.eligible && result.offeredCategories.length > 0) {
          const preferredCatId =
            initialCategoryId ?? result.lastCompletedService?.categoryId ?? null;
          const matchedCat =
            result.offeredCategories.find((c) => c.categoryId === preferredCatId) ??
            null;

          if (matchedCat && matchedCat.tasks.length > 0) {
            const preferredTaskIds = initialTaskId
              ? [initialTaskId]
              : result.lastCompletedService?.taskIds ?? [];
            const matchedTask = matchedCat.tasks.find((t) =>
              preferredTaskIds.includes(t.taskId)
            );
            setSelectedCategoryId(matchedCat.categoryId);
            setSelectedTaskId(matchedTask ? matchedTask.taskId : matchedCat.tasks[0].taskId);
          } else {
            const firstCat = result.offeredCategories.find((c) => c.tasks.length > 0);
            if (firstCat) {
              setSelectedCategoryId(firstCat.categoryId);
              setSelectedTaskId(firstCat.tasks[0].taskId);
            }
          }
        }
      } catch (error) {
        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }
        setErrorMessage(getRebookEligibilityErrorMessage(error));
      } finally {
        if (isMountedRef.current && requestId === requestIdRef.current) {
          setIsChecking(false);
        }
      }
    },
    [initialCategoryId, initialTaskId]
  );

  useEffect(() => {
    if (!visible || !helperId || !Number.isSafeInteger(helperId) || helperId <= 0) {
      requestIdRef.current += 1;
      return;
    }

    let active = true;
    const init = async () => {
      setIsLoadingAddresses(true);
      setEligibility(null);
      setErrorMessage('');
      try {
        const list = await customerProfileService.listAddresses();
        if (!active || !isMountedRef.current) return;
        setAddresses(list);
        const defaultAddr =
          list.find((a) => a.isDefault && hasValidCoordinates(a)) ??
          list.find((a) => hasValidCoordinates(a)) ??
          null;
        setSelectedAddress(defaultAddr);
        if (defaultAddr) {
          void runEligibilityCheck(helperId, defaultAddr);
        } else {
          setAddressModalVisible(true);
        }
      } catch (error) {
        if (!active || !isMountedRef.current) return;
        setErrorMessage(getRebookEligibilityErrorMessage(error));
      } finally {
        if (active && isMountedRef.current) {
          setIsLoadingAddresses(false);
        }
      }
    };

    void init();

    return () => {
      active = false;
    };
  }, [visible, helperId, runEligibilityCheck]);

  const handleAddressChanged = (addr: CustomerAddress) => {
    setAddressModalVisible(false);
    setSelectedAddress(addr);
    if (helperId && hasValidCoordinates(addr)) {
      void runEligibilityCheck(helperId, addr);
    }
  };

  const handleContinueDirect = () => {
    if (
      !eligibility?.eligible ||
      !selectedCategoryId ||
      !selectedTaskId ||
      !hasValidCoordinates(selectedAddress) ||
      !helperId
    ) {
      return;
    }

    onClose();
    releaseNavigationFocus();
    router.push({
      pathname: '/customer/booking',
      params: {
        assignmentMode: 'DIRECT',
        rebookOrigin: 'REBOOK',
        selectedHelperId: String(eligibility.helper.id || helperId),
        selectedHelperName: eligibility.helper.fullName || helperName || 'Helper',
        categoryId: String(selectedCategoryId),
        taskId: String(selectedTaskId),
        addressId: String(selectedAddress.id),
        address: `${selectedAddress.addressLine1}, ${selectedAddress.city} - ${selectedAddress.postalCode}`,
        latitude: String(selectedAddress.latitude),
        longitude: String(selectedAddress.longitude),
      },
    });
  };

  const handleChooseAnotherHelper = () => {
    const catId = selectedCategoryId ?? initialCategoryId ?? eligibility?.lastCompletedService?.categoryId;
    const tId = selectedTaskId ?? initialTaskId ?? eligibility?.lastCompletedService?.taskIds?.[0];
    onClose();
    releaseNavigationFocus();
    if (catId && tId) {
      router.push({
        pathname: '/customer/service-details',
        params: { categoryId: String(catId), taskId: String(tId) },
      });
    } else {
      router.push('/customer/(tabs)');
    }
  };

  const handleFindHelperForMe = () => {
    const catId = selectedCategoryId ?? initialCategoryId ?? eligibility?.lastCompletedService?.categoryId;
    const tId = selectedTaskId ?? initialTaskId ?? eligibility?.lastCompletedService?.taskIds?.[0];
    onClose();
    releaseNavigationFocus();
    if (catId && tId && hasValidCoordinates(selectedAddress)) {
      router.push({
        pathname: '/customer/booking',
        params: {
          assignmentMode: 'AUTOMATIC',
          categoryId: String(catId),
          taskId: String(tId),
          addressId: String(selectedAddress.id),
          address: `${selectedAddress.addressLine1}, ${selectedAddress.city} - ${selectedAddress.postalCode}`,
          latitude: String(selectedAddress.latitude),
          longitude: String(selectedAddress.longitude),
        },
      });
    } else {
      router.push('/customer/(tabs)');
    }
  };

  const selectedCategory = eligibility?.offeredCategories.find(
    (c) => c.categoryId === selectedCategoryId
  );
  const canContinue =
    Boolean(eligibility?.eligible) &&
    Boolean(selectedCategoryId) &&
    Boolean(selectedTaskId) &&
    hasValidCoordinates(selectedAddress) &&
    !isChecking;

  const reasonMessages = eligibility && !eligibility.eligible
    ? getRebookEligibilityReasonMessages(eligibility.reasons)
    : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              Rebook {eligibility?.helper.fullName || helperName || 'Helper'}
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close rebook modal"
            >
              <Ionicons name="close" size={20} color="#151629" />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            <View style={styles.addressCard}>
              <View style={styles.addressRow}>
                <Text style={styles.addressLabel}>Service address</Text>
                <Pressable onPress={() => setAddressModalVisible(true)}>
                  <Text style={styles.changeAddressText}>Change address</Text>
                </Pressable>
              </View>
              <Text style={styles.addressValue}>
                {selectedAddress
                  ? `${selectedAddress.label}: ${selectedAddress.addressLine1}, ${selectedAddress.city}`
                  : 'No valid service address selected'}
              </Text>
            </View>

            {isLoadingAddresses || isChecking ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color="#151629" />
                <Text style={styles.mutedText}>Checking live helper availability...</Text>
              </View>
            ) : errorMessage ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => {
                    if (helperId && selectedAddress) {
                      void runEligibilityCheck(helperId, selectedAddress);
                    }
                  }}
                >
                  <Text style={styles.primaryBtnText}>Try again</Text>
                </Pressable>
              </View>
            ) : eligibility && eligibility.eligible ? (
              eligibility.offeredCategories.length === 0 ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>
                    This helper has no services available for booking right now.
                  </Text>
                </View>
              ) : (
                <View style={styles.section}>
                  <View style={styles.eligibleBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#0C7D68" />
                    <Text style={styles.eligibleText}>Available for direct booking</Text>
                  </View>

                  <Text style={styles.sectionHeading}>Select service</Text>
                  <View style={styles.chipWrap}>
                    {eligibility.offeredCategories.map((cat) => {
                      const active = cat.categoryId === selectedCategoryId;
                      return (
                        <Pressable
                          key={cat.categoryId}
                          style={[styles.chip, active && styles.chipSelected]}
                          onPress={() => {
                            setSelectedCategoryId(cat.categoryId);
                            setSelectedTaskId(cat.tasks[0]?.taskId ?? null);
                          }}
                        >
                          <Text style={styles.chipText}>{cat.categoryName}</Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {selectedCategory && selectedCategory.tasks.length > 0 ? (
                    <>
                      <Text style={styles.sectionHeading}>Select task</Text>
                      <View style={styles.chipWrap}>
                        {selectedCategory.tasks.map((task) => {
                          const active = task.taskId === selectedTaskId;
                          return (
                            <Pressable
                              key={task.taskId}
                              style={[styles.chip, active && styles.chipSelected]}
                              onPress={() => setSelectedTaskId(task.taskId)}
                            >
                              <Text style={styles.chipText}>{task.taskName}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </>
                  ) : null}

                  <Pressable
                    style={[styles.primaryBtn, !canContinue && styles.disabledBtn]}
                    disabled={!canContinue}
                    onPress={handleContinueDirect}
                  >
                    <Text style={styles.primaryBtnText}>Continue booking</Text>
                  </Pressable>
                </View>
              )
            ) : eligibility && !eligibility.eligible ? (
              <View style={styles.section}>
                <View style={styles.ineligibleBox}>
                  {reasonMessages.map((msg, idx) => (
                    <Text key={idx} style={styles.ineligibleText}>
                      • {msg}
                    </Text>
                  ))}
                </View>

                <Pressable
                  style={styles.primaryBtn}
                  onPress={() => {
                    if (helperId && selectedAddress) {
                      void runEligibilityCheck(helperId, selectedAddress);
                    }
                  }}
                >
                  <Text style={styles.primaryBtnText}>Try again</Text>
                </Pressable>

                <Pressable style={styles.secondaryBtn} onPress={handleChooseAnotherHelper}>
                  <Text style={styles.secondaryBtnText}>Choose another helper</Text>
                </Pressable>

                <Pressable style={styles.secondaryBtn} onPress={handleFindHelperForMe}>
                  <Text style={styles.secondaryBtnText}>Find a helper for me</Text>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>

      <CustomerAddressModal
        visible={addressModalVisible}
        addresses={addresses}
        selectedAddressId={selectedAddress?.id ?? null}
        onClose={() => setAddressModalVisible(false)}
        onAddressSaved={handleAddressChanged}
        onAddressDeleted={(deletedId) => {
          setAddresses((prev) => prev.filter((a) => a.id !== deletedId));
          if (selectedAddress?.id === deletedId) {
            setSelectedAddress(null);
            setEligibility(null);
          }
        }}
        onAddressSelected={handleAddressChanged}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(21, 22, 41, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#151629',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  addressCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E4EC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  addressLabel: {
    fontSize: 12,
    color: '#5F667A',
    fontWeight: '600',
  },
  changeAddressText: {
    fontSize: 12,
    color: '#151629',
    fontWeight: '700',
  },
  addressValue: {
    fontSize: 13,
    color: '#151629',
  },
  centerBox: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  mutedText: {
    fontSize: 13,
    color: '#5F667A',
  },
  section: {
    gap: 10,
    paddingBottom: 12,
  },
  eligibleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E6F4F1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  eligibleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0C7D68',
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
  },
  chipSelected: {
    backgroundColor: '#FFF2C2',
    borderColor: '#FFC619',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#151629',
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFC619',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#151629',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  secondaryBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E4EC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#151629',
  },
  errorBox: {
    backgroundColor: '#FCE8E8',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  errorText: {
    fontSize: 13,
    color: '#C62828',
  },
  ineligibleBox: {
    backgroundColor: '#FFF8DF',
    borderWidth: 1,
    borderColor: '#FFE082',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  ineligibleText: {
    fontSize: 13,
    color: '#151629',
  },
});
