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
  // The picture slides; the text stays put and is drawn separately.
  layer: 'image' | 'text';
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
  layer,
}: PromotionalBannerProps) {
  const { width } = useWindowDimensions();

  if (
    !isPromotionalBanner(banner) ||
    !isPromotionCurrentlyActive(banner)
  ) {
    return null;
  }

  const hasAction =
    banner.action.type !== 'NONE';

  const actionLabel =
    getActionLabel(banner.action);

  const description =
    banner.description?.trim();

  // "20% OFF on Home Cleaning": the offer is drawn large, the rest below it.
  const [, headline, rest] =
    /^((?:₹\s*)?\d+\s*%?(?:\s*off)?)(?:\s+|$)(.*)$/i.exec(banner.title.trim()) ??
    ['', '', banner.title.trim()];

  // Nothing is cut off: text wraps, and gets smaller as it gets longer.
  const length = banner.title.length + (description?.length ?? 0);
  const size =
    (Math.max(280, Math.min(width, 520)) / 400) *
    (length > 90 ? 0.68 : length > 60 ? 0.78 : length > 35 ? 0.9 : 1);
  const type = (fontSize: number) => ({ fontSize: fontSize * size, lineHeight: fontSize * size * 1.18 });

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

  if (layer === 'image') {
    return (
      <View style={styles.container}>
      {!!banner.imageUrl?.trim() && (
          <View style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
            <CatalogServiceImage imageUrl={banner.imageUrl} style={styles.image} fallback={null} />
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.textLayer} pointerEvents="box-none">
      <View style={styles.content}>
        <View accessible accessibilityRole="header" accessibilityLabel={banner.title}>
          {!!headline && (
            <Text style={[styles.headline, type(27)]} maxFontSizeMultiplier={1}>
              {headline.toUpperCase()}
            </Text>
          )}
          {!!rest && (
            <Text style={[styles.title, type(headline ? 13 : 17)]} maxFontSizeMultiplier={1}>
              {rest}
            </Text>
          )}
        </View>

        {!!description && (
          <Text style={[styles.description, type(11)]} maxFontSizeMultiplier={1}>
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
              Book Now
            </Text>
          </Pressable>
        )}
      </View>

    </View>
  );
}

export default PromotionalBanner;

const styles = StyleSheet.create({
  textLayer: { flex: 1, flexDirection: 'row' },
  container: { width: '100%', aspectRatio: 3, overflow: 'hidden', backgroundColor: '#FFC619', flexDirection: 'row' },


  content: { alignSelf: 'stretch', justifyContent: 'center', alignItems: 'flex-start', width: '56%', paddingLeft: 40, gap: 2 },


  headline: { color: '#151629', fontWeight: '900', letterSpacing: -0.5 },
  title: { color: '#151629', fontWeight: '800' },

  description: { color: '#151629', fontWeight: '600' },

  actionButton: { marginTop: 4, backgroundColor: '#151629', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 },

  actionButtonPressed: {
    backgroundColor: '#E8DFFF',
  },

  actionButtonDisabled: {
    opacity: 0.55,
  },

  actionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },




  image: { width: '100%', height: '100%' },


});
