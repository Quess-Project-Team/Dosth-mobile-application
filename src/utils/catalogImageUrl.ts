export const resolveCatalogImageUrl = (
  imageUrl: string | null | undefined,
  apiBaseUrl: string
): string | undefined => {
  const value = imageUrl?.trim();

  if (!value) return undefined;

  // Reject protocol-relative URLs and ambiguous paths.
  if (
    value.startsWith('//') ||
    value.includes('\\') ||
    /\s/.test(value)
  ) {
    return undefined;
  }

  try {
    const base = new URL(apiBaseUrl);

    if (!['http:', 'https:'].includes(base.protocol)) {
      return undefined;
    }

    const resolved = new URL(
      value,
      `${base.href.replace(/\/+$/, '')}/`
    );

    if (
      !['http:', 'https:'].includes(resolved.protocol) ||
      resolved.username ||
      resolved.password
    ) {
      return undefined;
    }

    // Prevent insecure images in HTTPS environments.
    if (
      base.protocol === 'https:' &&
      resolved.protocol !== 'https:'
    ) {
      return undefined;
    }

    return resolved.href;
  } catch {
    return undefined;
  }
};