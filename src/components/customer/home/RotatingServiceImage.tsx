import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { styles } from '../../../styles/customer/serviceCard.styles';

interface RotatingServiceImageProps {
  images: readonly ImageSourcePropType[];
  intervalMs?: number;
}

export default function RotatingServiceImage({
  images,
  intervalMs = 3000,
}: RotatingServiceImageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const fadeOpacity = useRef(
    new Animated.Value(1)
  ).current;

  useEffect(() => {
    setCurrentIndex(0);
    fadeOpacity.setValue(1);

    if (images.length <= 1) return;

    const timer = setInterval(() => {
      fadeOpacity.stopAnimation();
      fadeOpacity.setValue(0);

      setCurrentIndex((previousIndex) =>
        (previousIndex + 1) % images.length
      );
    }, intervalMs);

    return () => {
      clearInterval(timer);
      fadeOpacity.stopAnimation();
    };
  }, [images, intervalMs, fadeOpacity]);

  useEffect(() => {
    if (images.length <= 1) {
      fadeOpacity.setValue(1);
      return;
    }

    const animation = Animated.timing(fadeOpacity, {
      toValue: 1,
      duration: 350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });

    animation.start();

    return () => animation.stop();
  }, [currentIndex, images.length, fadeOpacity]);

  if (images.length === 0) return null;

  return (
    <Animated.Image
      source={images[currentIndex % images.length]}
      style={[
        styles.serviceImage,
        { opacity: fadeOpacity },
      ]}
      resizeMode="contain"
      accessible={false}
    />
  );
}