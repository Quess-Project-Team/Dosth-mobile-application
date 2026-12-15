import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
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

  useEffect(() => {
    setCurrentIndex(0);

    if (images.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((previousIndex) =>
        (previousIndex + 1) % images.length
      );
    }, intervalMs);

    return () => clearInterval(timer);
  }, [images, intervalMs]);

  if (images.length === 0) return null;

  return (
    <Image
      source={images[currentIndex % images.length]}
      style={styles.serviceImage}
      resizeMode="contain"
      accessible={false}
    />
  );
}