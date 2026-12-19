import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import CatalogServiceImage from '../home/CatalogServiceImage';

import type {
  PromotionalBanner as PromotionalBannerData,
  PromotionAction,
} from '../../../types/dynamicPromotions';

import {
  isPromotionalBanner,
  isPromotionCurrentlyActive,
} from '../../../utils/dynamicPromotionValidation';

interface PromotionalBannerProps {
  banner: PromotionalBannerData;
  onAction: (action: PromotionAction) => void;
  disabled?: boolean;
}

const getActionLabel = (
  action: PromotionAction
): string => {
  switch (action.type) {
    case 'CATEGORY':
      return 'Explore services';

    case 'SERVICE':
      return 'View service';

    case 'OFFER':
      return 'Explore offer';

    default:
      return '';
  }
};

export function PromotionalBanner({
  banner,
  onAction,
  disabled = false,
}: PromotionalBannerProps) {
  const { width, fontScale } =
    useWindowDimensions();

  if (
    !isPromotionalBanner(banner) ||
    !isPromotionCurrentlyActive(banner)
  ) {
    return null;
  }

  const compact =
    width < 360 || fontScale > 1.3;

  const hasAction =
    banner.action.type !== 'NONE';

  const actionLabel =
    getActionLabel(banner.action);

  const description =
    banner.description?.trim();

  const handleAction = () => {
    if (
      disabled ||
      !hasAction ||
      !isPromotionCurrentlyActive(banner)
    ) {
      return;
    }

    onAction(banner.action);
  };

  return (
    <View
      style={[
        styles.container,
        compact && styles.compactContainer,
      ]}
    >
      <View
        style={styles.decorationTop}
        pointerEvents="none"
        accessible={false}
      />

      <View
        style={styles.decorationBottom}
        pointerEvents="none"
        accessible={false}
      />

      <View style={styles.content}>
        <Text style={styles.eyebrow}>
          DISCOVER MYDOSTH
        </Text>

        <Text
          style={styles.title}
          accessibilityRole="header"
        >
          {banner.title}
        </Text>

        {!!description && (
          <Text style={styles.description}>
            {description}
          </Text>
        )}

        {hasAction && (
          <Pressable
            onPress={handleAction}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={
              banner.accessibilityLabel?.trim() ||
              `${actionLabel}: ${banner.title}`
            }
            accessibilityState={{ disabled }}
            style={({ pressed }) => [
              styles.actionButton,
              pressed &&
                !disabled &&
                styles.actionButtonPressed,
              disabled &&
                styles.actionButtonDisabled,
            ]}
          >
            <Text style={styles.actionText}>
              {actionLabel}
            </Text>

            <Text
              style={styles.actionArrow}
              accessible={false}
            >
              {'\u2192'}
            </Text>
          </Pressable>
        )}
      </View>

      {!!banner.imageUrl?.trim() && (
        <View
          style={[
            styles.imageContainer,
            compact &&
              styles.compactImageContainer,
          ]}
          pointerEvents="none"
          accessible={false}
        >
          <CatalogServiceImage
            imageUrl={banner.imageUrl}
            style={styles.image}
            fallback={null}
          />
        </View>
      )}
    </View>
  );
}

export default PromotionalBanner;

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#392276',
    borderRadius: 20,
    padding: 18,
    minHeight: 180,
    overflow: 'hidden',
    gap: 12,
  },

  compactContainer: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  content: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },

  eyebrow: {
    color: '#E1D3FF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },

  description: {
    color: '#F0E9FF',
    fontSize: 13,
    fontWeight: '400',
  },

  actionButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 48,
    maxWidth: '100%',
    marginTop: 6,
    gap: 8,
  },

  actionButtonPressed: {
    backgroundColor: '#E8DFFF',
  },

  actionButtonDisabled: {
    opacity: 0.55,
  },

  actionText: {
    color: '#392276',
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },

  actionArrow: {
    color: '#392276',
    fontSize: 18,
    fontWeight: '600',
  },

  imageContainer: {
    width: '34%',
    maxWidth: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },

  compactImageContainer: {
    width: '100%',
    maxWidth: 160,
    alignSelf: 'center',
  },

  image: {
    width: '100%',
    height: 140,
  },

  decorationTop: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -90,
    right: -55,
  },

  decorationBottom: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -100,
    left: -35,
  },
});