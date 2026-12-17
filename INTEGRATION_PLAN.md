# DOSTH Mobile Integration Plan (R1–R3)

## Baseline
- **Mobile Branch**: `feat/r1-catalog-backend-integration` (`4725e3e`)
- **Backend Checkpoint**: `05e51eb` (`http://localhost:8080/api/v1`)
- **Admin Web Checkpoint**: `624acc0` (read-only)
- **Target**: Complete R1–R3 mobile backend integration within 3.5 hours.

## Phases & Scope
1. **R1: Catalog & Media Discovery**
   - Wire `customerCatalogService.ts` to `GET /api/v1/categories`, `GET /api/v1/categories/{id}/tasks`, and `GET /api/v1/catalog-media/{categories|tasks}/{id}/image`.
   - Reuse `CatalogServiceImage.tsx`, `ServiceCard.tsx`, `SubcategorySheet.tsx`, `catalogImageUrl.ts`, `catalogOrdering.ts`, `catalogTaskSelection.ts`.
2. **R2: Dynamic Form Config, Quotes & Idempotent Booking Confirmation**
   - Wire `GET /api/v1/categories/{category}/tasks/{task}/form-config` (and `GET /api/v1/categories/{id}/form-config`).
   - Wire `POST /api/v1/bookings/quote`, `GET /api/v1/bookings/quotes/{id}`, and `POST /api/v1/bookings/confirm`.
   - Reuse `DynamicBookingForm.tsx`, `DynamicBookingReview.tsx`, `DynamicPriceBreakdown.tsx`, `DynamicQuoteStatus.tsx`, `dynamicBooking*.ts`, `dynamicQuote*.ts`.
3. **R3: Promotional Banners, Offer Eligibility & Historical Pricing**
   - Wire `GET /api/v1/promotions/banners?placement=...`, `GET /api/v1/promotions/banners/{id}/image`, and `POST /api/v1/promotions/offers/eligibility`.
   - Wire Customer & Helper historical pricing (`GET /api/v1/bookings/{id}/bill`, `GET /api/v1/helpers/me/earnings`).
   - Reuse `PromotionalBanner.tsx`, `PromotionalCarousel.tsx`, `BookingOfferSelector.tsx`, `dynamicOfferSelection.ts`, `dynamicPromotionValidation.ts`.

## Guardrails
- Modify **only** `Dosth Mobile Application`.
- Preserve existing GPS, address management, authentication, and helper availability implementations.
- Do not bypass backend financial or business approval gates.
