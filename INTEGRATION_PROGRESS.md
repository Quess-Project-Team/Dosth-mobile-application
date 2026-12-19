# DOSTH Mobile Integration Progress

## Completed
- **Task 1: Preparation**
  - Verified Mobile (`feat/r1-catalog-backend-integration` @ `4725e3e`), Backend (`05e51eb`), and Admin Web (`624acc0`).
  - Mapped all R1–R3 backend controllers and existing mobile services, types, utils, and components.
- **Task 2: Catalog and Media (R1)**
  - Verified `GET http://localhost:8080/actuator/health` (`200 OK`), `GET /api/v1/categories` (`200 OK`, public), and `GET /api/v1/categories/1/tasks` (`200 OK`, public).
  - Corrected `API_CONTRACTS.md` with actual endpoint-specific authentication requirements (public vs JWT-protected).
  - Verified existing R1 implementation (`customerCatalogService.ts`, `customer.ts`, `catalogImageUrl.ts`, `catalogOrdering.ts`, `CatalogServiceImage.tsx`) already satisfies all R1 catalog & media requirements.
  - Ran `tsc --noEmit`, ESLint on R1 files, and full regression suite (`595/595` passing).

- **Task 3: Catalog Refresh and Availability**
  - Added pull-to-refresh (`RefreshControl`), focus-return refresh (`useFocusEffect`), stale-response guard (`catalogRequestIdRef`), and transient-error category preservation in `src/app/customer/(tabs)/index.tsx`.
  - Verified `SubcategorySheet.tsx`, `service-details.tsx`, and `booking.tsx` active/inactive filtering and stale-response guards.
  - Added `tests/catalogRefreshAndMedia.test.mjs` (4 tests) for media URL safety and catalog ordering/filtering.
  - Full regression suite: `599/599` passing (`595` existing + `4` new).
  - Populated-catalog runtime testing remains pending (local DB currently has no tasks for category 1).

- **Task 4: Dynamic Booking Configuration and Forms (R2)**
  - Verified `GET /api/v1/categories/{category}/tasks/{task}/form-config` (`CustomerServiceConfigurationController`, public, returns `404 SERVICE_CONFIGURATION_NOT_FOUND` when unpublished).
  - Added `customerCatalogService.getTaskFormConfig(categoryId, taskId)` with strict `parseDynamicBookingConfig` validation.
  - Wired `DynamicBookingForm` into `src/app/customer/booking.tsx` for single-task dynamic booking with stale-response protection and legacy-submit guard.
  - Added `tests/dynamicServiceConfigIntegration.test.mjs` (3 tests) covering all 4 pricing models, schemaVersion rejection, defaults, and validation.
  - Full regression suite: `602/602` passing (`tsc --noEmit` exit `0`, ESLint exit `0`, `git diff --check` exit `0`).

- **Task 5: Authoritative Quote Integration (R2)**
  - Verified `POST /api/v1/bookings/quote` and `GET /api/v1/bookings/quotes/{id}` (`BookingQuoteController`, `ROLE_CUSTOMER` JWT required, `Cache-Control: no-store`).
  - Added `customerBookingService.createBookingQuote` and `customerBookingService.getBookingQuote` with `parseDynamicBookingQuote` validation.
  - Connected quote lifecycle (`IDLE`, `LOADING`, `READY`, `EXPIRED`, `UNAVAILABLE`, `ERROR`) to `src/app/customer/booking.tsx` using `DynamicQuoteStatus` and `DynamicPriceBreakdown`.
  - Added `tests/dynamicQuoteIntegration.test.mjs` (3 tests); full regression suite: `605/605` passing (`tsc --noEmit` exit `0`, ESLint exit `0`, `git diff --check` exit `0`).

- **Task 6: Booking Review and Idempotent Confirmation (R2)**
  - Verified `POST /api/v1/bookings/confirm` (`BookingConfirmationController`, `ROLE_CUSTOMER` JWT required, `Cache-Control: no-store`).
  - Added `customerBookingService.confirmDynamicBooking` with strict response validation (`bookingId`, `status`, `quoteId`).
  - Connected idempotent confirmation, synchronous double-tap lock (`isConfirmingRef`), key reuse on retry (`confirmationAttemptRef`), and navigation to `/customer/finding-helper` in `src/app/customer/booking.tsx`.
  - Added `tests/dynamicBookingConfirmationIntegration.test.mjs` (2 tests); full regression suite: `607/607` passing (`tsc --noEmit` exit `0`, ESLint exit `0`, `git diff --check` exit `0`).

- **Task 7: Promotional Banners and Carousel (R3)**
  - Verified `GET /api/v1/promotions/banners?placement=CUSTOMER_HOME` (`200 []`, public, `Cache-Control: no-store`; supported placements: `CUSTOMER_HOME`, `SERVICE_DETAILS`, `BOOKING`).
  - Added `customerCatalogService.listPromotionalBanners(placement)` with `getActivePromotionalBanners` validation.
  - Connected `PromotionalCarousel` to `src/app/customer/(tabs)/index.tsx` with stale-response protection (`bannerRequestIdRef`), pull-to-refresh/focus refresh, and `CATEGORY` / `SERVICE` / `OFFER` action routing.
  - Added `tests/promotionalBannersIntegration.test.mjs` (2 tests); full regression suite: `609/609` passing (`tsc --noEmit` exit `0`, ESLint exit `0`, `git diff --check` exit `0`).

- **Task 8: Offer Eligibility and Discounted Quotes (R3)**
  - Verified `POST /api/v1/promotions/offers/eligibility` (`OfferEligibilityController`, `ROLE_CUSTOMER` JWT required, `Cache-Control: no-store`).
  - Added `customerBookingService.evaluateOfferEligibility` with `getAvailableBookingOffers` validation.
  - Integrated `BookingOfferSelector`, `offerId` quote re-evaluation, and stale-response guards (`offerRequestIdRef`) in `src/app/customer/booking.tsx`.
  - Completed `SERVICE_DETAILS` (`service-details.tsx`) and `BOOKING` (`booking.tsx`) `PromotionalCarousel` placements.
  - Added `tests/offerEligibilityIntegration.test.mjs` (2 tests); full regression suite: `611/611` passing (`tsc --noEmit` exit `0`, ESLint exit `0`, `git diff --check` exit `0`).

- **Task 9: Historical Pricing and Booking Lifecycle**
  - Verified `dynamicPricing` in `CustomerMobileDtos.java` and `HelperWorkflowDtos.java` (`dynamic_pricing` in DB projection).
  - Integrated `DynamicPriceBreakdown` with `isDynamicPriceBreakdown` runtime validation into `src/app/customer/booking-details.tsx` (preserving legacy `Hourly rate` / `Estimated amount` fallback).
  - Integrated `resolveHistoricalPricingAliases` into `src/utils/bookingNormalizer.ts` so conflicting camelCase/snake_case aliases remain invalid rather than falling back to legacy.
  - Added `tests/historicalPricingIntegration.test.mjs` and `tests/customerBookingNormalizerAlias.test.mjs`.
- **Task 10: Final Verification & Handoff**
  - Added `src/utils/helperOfferPolling.ts` and `tests/helperOfferPollingReliability.test.mjs` for Helper offer expiration selection.
  - Full regression suite: `645/645` passing across 35 suites (`tsc --noEmit` exit `0`, targeted ESLint exit `0`, `git diff --check` exit `0`).
  - **Implemented & Unit-Tested**: R1–R3 mobile services, validation utilities, and `helperOfferPolling` selection logic.
  - **Live-Verified (Unauthenticated)**: `GET /actuator/health` (`200`), `GET /api/v1/categories` (`200`), `GET /api/v1/categories/1/tasks` (`200 []`), `GET /api/v1/promotions/banners?placement=CUSTOMER_HOME` (`200 []`).
  - **Pending Verification**: Asynchronous race-condition regression coverage, confirmation retry/remount behavior, `DynamicBookingReview` integration, promotional navigation, and authenticated live E2E flows (`POST /bookings/quote`, `POST /bookings/confirm`, `POST /promotions/offers/eligibility`, customer bills, helper earnings/polling) pending seeded backend data, JWTs, and approved policy flags.

## Pending
- Live authenticated end-to-end verification against seeded backend data and approved policy flags (`dynamic.booking.quote-policy-approved`, `dynamic.booking.confirmation-policy-approved`).
