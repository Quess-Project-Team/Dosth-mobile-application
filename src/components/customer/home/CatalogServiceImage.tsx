import LazyImage from '../../../components/common/LazyImage';
import React, { useState } from 'react';
import { } from 'react-native';
import type { ImageStyle, StyleProp } from 'react-native';

import { API_BASE_URL } from '../../../services/api';
import { resolveCatalogImageUrl } from '../../../utils/catalogImageUrl';

interface CatalogServiceImageProps {
  imageUrl?: string | null;
  style: StyleProp<ImageStyle>;
  fallback: React.ReactNode;
}

interface RemoteCatalogImageProps {
  uri: string;
  style: StyleProp<ImageStyle>;
  fallback: React.ReactNode;
}

function RemoteCatalogImage({
  uri,
  style,
  fallback,
}: RemoteCatalogImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return <>{fallback}</>;
  }

  return (
    <LazyImage
      source={{ uri }}
      style={style}
      resizeMode="contain"
      accessible={false}
      onError={() => setHasFailed(true)}
    />
  );
}

export default function CatalogServiceImage({
  imageUrl,
  style,
  fallback,
}: CatalogServiceImageProps) {
  const uri = resolveCatalogImageUrl(
    imageUrl,
    API_BASE_URL
  );

  if (!uri) {
    return <>{fallback}</>;
  }

  return (
    <RemoteCatalogImage
      key={uri}
      uri={uri}
      style={style}
      fallback={fallback}
    />
  );
}