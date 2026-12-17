import type { HelperJobOffer } from '../types/helper';

export interface SelectedOfferResult {
  offer: HelperJobOffer | null;
  countdownSeconds: number;
}

export function hasValidOfferExpiration(
  offer: Pick<HelperJobOffer, 'expires_in_seconds'> | null | undefined
): boolean {
  return (
    Boolean(offer) &&
    typeof offer?.expires_in_seconds === 'number' &&
    Number.isFinite(offer.expires_in_seconds) &&
    offer.expires_in_seconds > 0
  );
}

export function selectNextValidOffer(
  offers: readonly HelperJobOffer[]
): SelectedOfferResult {
  const validOffer = offers.find(
    (offer) =>
      (offer.status === 'PENDING' || offer.status === 'OFFERED') &&
      hasValidOfferExpiration(offer)
  );

  if (!validOffer || typeof validOffer.expires_in_seconds !== 'number') {
    return { offer: null, countdownSeconds: 0 };
  }

  return {
    offer: validOffer,
    countdownSeconds: Math.ceil(validOffer.expires_in_seconds),
  };
}
