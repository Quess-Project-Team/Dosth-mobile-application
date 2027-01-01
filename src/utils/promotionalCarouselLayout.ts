export type PromotionalCarouselPageWidth = number | '100%';

export interface PromotionalCarouselLayout {
  pageWidth: PromotionalCarouselPageWidth;
  snapInterval: number | undefined;
}

export const getPromotionalCarouselLayout = (
  measuredWidth: number
): PromotionalCarouselLayout => {
  if (Number.isFinite(measuredWidth) && measuredWidth > 0) {
    return {
      pageWidth: measuredWidth,
      snapInterval: measuredWidth,
    };
  }

  return {
    pageWidth: '100%',
    snapInterval: undefined,
  };
};
