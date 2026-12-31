import React, { useState } from 'react';
import LazyImage from '../../common/LazyImage';
import type { ImageResizeMode, ImageStyle, StyleProp } from 'react-native';

import { API_BASE_URL } from '../../../services/api';
import { resolveCatalogImageUrl } from '../../../utils/catalogImageUrl';

interface CatalogServiceImageProps {
  imageUrl?: string | null;
  style: StyleProp<ImageStyle>;
  fallback: React.ReactNode;
  resizeMode?: ImageResizeMode;
}

interface RemoteCatalogImageProps {
  uri: string;
  style: StyleProp<ImageStyle>;
  fallback: React.ReactNode;
  resizeMode: ImageResizeMode;
}

function RemoteCatalogImage({
  uri,
  style,
  fallback,
  resizeMode,
}: RemoteCatalogImageProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return <>{fallback}</>;
  }

  return (
    <LazyImage
      source={{ uri }}
      style={style}
      resizeMode={resizeMode}
      accessible={false}
      onError={() => setHasFailed(true)}
    />
  );
}

export default function CatalogServiceImage({
  imageUrl,
  style,
  fallback,
  resizeMode = 'cover',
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
      resizeMode={resizeMode}
    />
  );
}