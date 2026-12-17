import React, {
  useEffect,
  useState,
} from 'react';

import {
  ActivityIndicator,
  AppState,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  BookingOffersState,
  OfferDiscount,
} from '../../../types/dynamicPromotions';

import {
  getAvailableBookingOffers,
  isBookingOfferSelectable,
  resolveSelectedBookingOffer,
} from '../../../utils/dynamicPromotionValidation';

interface BookingOfferSelectorProps {
  state: BookingOffersState;
  selectedOfferId: string | null;
  onChange: (offerId: string | null) => void;
  onRetry?: () => void;
  disabled?: boolean;
}

const formatMoney = (
  amountMinor: number
): string => {
  const digits = String(amountMinor)
    .padStart(3, '0');

  const whole = Number(
    digits.slice(0, -2)
  ).toLocaleString('en-IN');

  const fraction = digits.slice(-2);

  return fraction === '00'
    ? `₹${whole}`
    : `₹${whole}.${fraction}`;
};

const formatDiscount = (
  discount: OfferDiscount
): string => {
  if (discount.type === 'PERCENTAGE') {
    return `${discount.percentage}% off`;
  }

  return `${formatMoney(
    discount.amountMinor
  )} off`;
};

export function BookingOfferSelector({
  state,
  selectedOfferId,
  onChange,
  onRetry,
  disabled = false,
}: BookingOfferSelectorProps) {
  const [now, setNow] = useState(
    () => Date.now()
  );

  const [expandedOfferId, setExpandedOfferId] =
    useState<string | null>(null);

  useEffect(() => {
    if (state.status !== 'READY') {
      return;
    }

    const initialTimer = setTimeout(
      () => setNow(Date.now()),
      0
    );

    const timer = setInterval(() => {
      if (AppState.currentState === 'active') {
        setNow(Date.now());
      }
    }, 1000);

    const subscription =
      AppState.addEventListener(
        'change',
        nextState => {
          if (nextState === 'active') {
            setNow(Date.now());
          }
        }
      );

    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
      subscription.remove();
    };
  }, [state.status]);

  const offers =
    state.status === 'READY'
      ? getAvailableBookingOffers(
          state.items,
          now
        )
      : [];

  const validSelectedOfferId =
    resolveSelectedBookingOffer(
      selectedOfferId,
      offers,
      now
    );

  const hasInvalidSelection =
    selectedOfferId !== null &&
    validSelectedOfferId === null;

  const renderRemoveButton = () => (
    selectedOfferId !== null && (
      <Pressable
        onPress={() => onChange(null)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        style={[
          styles.removeButton,
          disabled && styles.disabledButton,
        ]}
      >
        <Text style={styles.removeText}>
          Remove selected offer
        </Text>
      </Pressable>
    )
  );

  if (
    state.status === 'IDLE' &&
    selectedOfferId === null
  ) {
    return null;
  }

  if (state.status === 'LOADING') {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>
          Available offers
        </Text>

        <View style={styles.loadingRow}>
          <ActivityIndicator
            size="small"
            color="#392276"
          />

          <Text
            style={styles.secondaryText}
            accessibilityLiveRegion="polite"
          >
            Checking available offers...
          </Text>
        </View>

        {renderRemoveButton()}
      </View>
    );
  }

  if (
    state.status === 'ERROR' ||
    state.status === 'IDLE'
  ) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>
          Available offers
        </Text>

        <Text
          style={styles.secondaryText}
          accessibilityLiveRegion="polite"
        >
          Offers are currently unavailable.
        </Text>

        {!!onRetry && (
          <Pressable
            onPress={onRetry}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            style={[
              styles.retryButton,
              disabled && styles.disabledButton,
            ]}
          >
            <Text style={styles.retryText}>
              Try again
            </Text>
          </Pressable>
        )}

        {renderRemoveButton()}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text
        style={styles.heading}
        accessibilityRole="header"
      >
        Available offers
      </Text>

      <Text style={styles.secondaryText}>
        Choose an eligible offer for your booking.
      </Text>

      {hasInvalidSelection && (
        <View style={styles.warningContainer}>
          <Text
            style={styles.warningText}
            accessibilityLiveRegion="polite"
          >
            Your selected offer is no longer
            available. Choose another offer or
            continue without one.
          </Text>
        </View>
      )}

      {offers.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.secondaryText}>
            No offers are currently available
            for this booking.
          </Text>
        </View>
      )}

      {offers.map(item => {
        const offer = item.offer;

        const selectable =
          isBookingOfferSelectable(item, now);

        const selected =
          validSelectedOfferId === offer.id;

        const expanded =
          expandedOfferId === offer.id;

        const hasTerms =
          (offer.terms?.length ?? 0) > 0;

        const statusLabel = selectable
          ? 'Eligible for your booking'
          : item.status === 'UNKNOWN'
            ? 'Eligibility not confirmed'
            : item.reason?.trim() ||
              'Not eligible for this booking';

        const maximumDiscount =
          offer.discount.type === 'PERCENTAGE'
            ? offer.discount.maximumDiscountMinor
            : null;

        const handleSelect = () => {
          if (
            disabled ||
            !isBookingOfferSelectable(
              item,
              Date.now()
            )
          ) {
            return;
          }

          onChange(offer.id);
        };

        return (
          <View
            key={offer.id}
            style={[
              styles.offerCard,
              selected && styles.selectedCard,
              !selectable &&
                styles.unavailableCard,
            ]}
          >
            <Pressable
              onPress={handleSelect}
              disabled={disabled || !selectable}
              accessibilityRole="radio"
              accessibilityLabel={
                `${offer.title}, ` +
                `${formatDiscount(offer.discount)}, ` +
                statusLabel
              }
              accessibilityState={{
                checked: selected,
                disabled: disabled || !selectable,
              }}
              style={styles.offerRow}
            >
              <View
                style={[
                  styles.discountIcon,
                  !selectable &&
                    styles.unavailableIcon,
                ]}
                accessible={false}
              >
                <Text
                  style={[
                    styles.discountIconText,
                    !selectable &&
                      styles.unavailableIconText,
                  ]}
                >
                  {offer.discount.type ===
                  'PERCENTAGE'
                    ? '%'
                    : '₹'}
                </Text>
              </View>

              <View style={styles.offerContent}>
                <Text style={styles.offerTitle}>
                  {offer.title}
                </Text>

                <Text style={styles.discountText}>
                  {formatDiscount(
                    offer.discount
                  )}
                </Text>

                {!!offer.description?.trim() && (
                  <Text
                    style={styles.secondaryText}
                  >
                    {offer.description}
                  </Text>
                )}

                {maximumDiscount != null && (
                  <Text
                    style={styles.secondaryText}
                  >
                    Maximum savings{' '}
                    {formatMoney(maximumDiscount)}
                  </Text>
                )}

                <Text
                  style={[
                    styles.eligibilityText,
                    selectable
                      ? styles.eligibleText
                      : styles.unavailableText,
                  ]}
                >
                  {statusLabel}
                </Text>
              </View>

              <View
                style={[
                  styles.radio,
                  selected &&
                    styles.selectedRadio,
                  !selectable &&
                    styles.unavailableRadio,
                ]}
                accessible={false}
              >
                {selected && (
                  <View style={styles.radioDot} />
                )}
              </View>
            </Pressable>

            {hasTerms && (
              <View style={styles.termsContainer}>
                <Pressable
                  onPress={() =>
                    setExpandedOfferId(
                      expanded ? null : offer.id
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    `${expanded ? 'Hide' : 'View'} ` +
                    `terms for ${offer.title}`
                  }
                  accessibilityState={{
                    expanded,
                  }}
                  style={styles.termsButton}
                >
                  <Text style={styles.termsLink}>
                    {expanded
                      ? 'Hide terms and conditions'
                      : 'View terms and conditions'}
                  </Text>
                </Pressable>

                {expanded &&
                  offer.terms?.map(
                    (term, index) => (
                      <Text
                        key={`${offer.id}:${index}`}
                        style={styles.termText}
                      >
                        {'• '}{term}
                      </Text>
                    )
                  )}
              </View>
            )}
          </View>
        );
      })}

      <Pressable
        onPress={() => onChange(null)}
        disabled={disabled}
        accessibilityRole="radio"
        accessibilityLabel="Continue without an offer"
        accessibilityState={{
          checked: selectedOfferId === null,
          disabled,
        }}
        style={[
          styles.noOfferButton,
          selectedOfferId === null &&
            styles.selectedCard,
          disabled && styles.disabledButton,
        ]}
      >
        <View style={styles.offerContent}>
          <Text style={styles.noOfferText}>
            Continue without an offer
          </Text>
        </View>

        <View
          style={[
            styles.radio,
            selectedOfferId === null &&
              styles.selectedRadio,
          ]}
          accessible={false}
        >
          {selectedOfferId === null && (
            <View style={styles.radioDot} />
          )}
        </View>
      </Pressable>

      <Text style={styles.footerText}>
        Final savings will be confirmed in
        your booking estimate.
      </Text>
    </View>
  );
}

export default BookingOfferSelector;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },

  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#392276',
  },

  secondaryText: {
    fontSize: 13,
    color: '#625B71',
    lineHeight: 19,
  },

  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
  },

  emptyContainer: {
    backgroundColor: '#F5F2FA',
    borderRadius: 12,
    padding: 14,
  },

  warningContainer: {
    backgroundColor: '#FFF4DF',
    borderRadius: 12,
    padding: 12,
  },

  warningText: {
    color: '#854D0E',
    fontSize: 13,
    lineHeight: 19,
  },

  offerCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3DDEB',
    borderRadius: 16,
  },

  selectedCard: {
    borderColor: '#392276',
    backgroundColor: '#F8F5FF',
  },

  unavailableCard: {
    backgroundColor: '#F5F4F7',
    borderColor: '#E4E1E8',
  },

  offerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    minHeight: 76,
    gap: 10,
  },

  offerContent: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  discountIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EDE5FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  unavailableIcon: {
    backgroundColor: '#E8E5EB',
  },

  discountIconText: {
    color: '#392276',
    fontSize: 22,
    fontWeight: '800',
  },

  unavailableIconText: {
    color: '#77717F',
  },

  offerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#292334',
  },

  discountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#392276',
  },

  eligibilityText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },

  eligibleText: {
    color: '#166534',
  },

  unavailableText: {
    color: '#625B71',
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#AAA2B5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 3,
  },

  selectedRadio: {
    borderColor: '#392276',
  },

  unavailableRadio: {
    borderColor: '#C6C1CC',
  },

  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#392276',
  },

  termsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E3DDEB',
    paddingHorizontal: 12,
  },

  termsButton: {
    minHeight: 48,
    justifyContent: 'center',
  },

  termsLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#392276',
  },

  termText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#625B71',
    paddingBottom: 8,
  },

  noOfferButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1,
    borderColor: '#E3DDEB',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },

  noOfferText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#392276',
  },

  removeButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  removeText: {
    color: '#392276',
    fontSize: 14,
    fontWeight: '600',
  },

  retryButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F2FA',
    borderRadius: 12,
  },

  retryText: {
    color: '#392276',
    fontSize: 14,
    fontWeight: '700',
  },

  disabledButton: {
    opacity: 0.55,
  },

  footerText: {
    color: '#625B71',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});