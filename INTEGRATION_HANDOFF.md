# DOSTH Mobile Integration Handoff

## Existing Reusable Mobile Modules
- **Services**: `src/services/customerCatalogService.ts`, `src/services/customerBookingService.ts`, `src/services/helperService.ts`, `src/services/api.ts`
- **Types**: `src/types/dynamicBooking.ts`, `src/types/dynamicPricing.ts`, `src/types/dynamicPromotions.ts`, `src/types/customer.ts`, `src/types/helper.ts`
- **Utils**: `src/utils/catalogImageUrl.ts`, `catalogOrdering.ts`, `catalogTaskSelection.ts`, `dynamicBooking*.ts`, `dynamicQuote*.ts`, `dynamicOfferSelection.ts`, `dynamicPromotionValidation.ts`
- **Components**: `src/components/customer/home/CatalogServiceImage.tsx`, `ServiceCard.tsx`, `SubcategorySheet.tsx`; `src/components/customer/booking/DynamicBookingForm.tsx`, `DynamicBookingReview.tsx`, `DynamicPriceBreakdown.tsx`, `DynamicQuoteStatus.tsx`; `src/components/customer/promotions/PromotionalBanner.tsx`, `PromotionalCarousel.tsx`, `BookingOfferSelector.tsx`

## Approval Gates & Test-Data Blockers
- **Auth Gate**: All `/api/v1/*` endpoints require a valid JWT (`401 AUTHENTICATION_FAILED` when unauthenticated).
- **Policy Gates**: Backend enforces quote/confirmation policy gates (`BookingQuotePolicyGateIntegrationTest`, `BookingConfirmationPolicyGateIntegrationTest`) and published-only visibility for catalog media, service configs, and promotional banners.
- **Test Data**: Unauthenticated read-only checks cannot verify seeded categories, tasks, service configs, or banners without a valid customer/helper JWT.

## Next Recommended Task
- **Task 7**: Wire R3 Promotional Banners (`GET /api/v1/promotions/banners`), Offer Eligibility (`POST /api/v1/promotions/offers/eligibility`), and Historical Pricing (`GET /api/v1/bookings/{id}/bill`, `GET /api/v1/helpers/me/earnings`).
