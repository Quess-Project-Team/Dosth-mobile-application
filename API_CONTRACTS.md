# DOSTH Mobile API Contracts (R1–R3)

Base URL: `http://localhost:8080/api/v1`

## 1. Category & Task Discovery (`CustomerCatalogController`)
- `GET /api/v1/categories` — **Public (no JWT required)**. List active categories.
- `GET /api/v1/categories/{id}/tasks` — **Public (no JWT required)**. List tasks for a category.
- `GET /api/v1/categories/{id}/form-config` — **Public (no JWT required)** (legacy/category-level form config).

## 2. Catalog Media (`CatalogMediaController`)
- `GET /api/v1/catalog-media/categories/{id}/image` — **Public (no JWT required)** (supports `?v=`, `If-None-Match`, `HEAD`).
- `GET /api/v1/catalog-media/tasks/{id}/image` — **Public (no JWT required)** (supports `?v=`, `If-None-Match`, `HEAD`).

## 3. Dynamic Task Form Configuration (`CustomerServiceConfigurationController`)
- `GET /api/v1/categories/{category}/tasks/{task}/form-config` — **Public (no JWT required)**. Returns versioned service configuration (`schemaVersion`, `categoryId`, `taskId`, `pricingModel`: `HOURLY | FIXED | QUANTITY | PACKAGE`, `supportsInstant`, `supportsScheduled`, `fields`, plus `duration` / `quantity` / `packages`). Returns `404 SERVICE_CONFIGURATION_NOT_FOUND` when no published configuration exists.

## 4. Quote Creation & Retrieval (`BookingQuoteController`)
- `POST /api/v1/bookings/quote` — **JWT required (`ROLE_CUSTOMER`)**, `Cache-Control: no-store`. Request: `{ bookingDraft, bookingMode: "INSTANT" | "SCHEDULED", addressText, latitude, longitude, scheduledAt?, offerId? }`. Response: `{ quoteId, schemaVersion, categoryId, taskId, pricingModel, bookingMode, createdAt, expiresAt, breakdown, appliedOffer }`. Returns `503 QUOTE_POLICY_UNAPPROVED` when policy gate is not approved, `404 SERVICE_CONFIGURATION_NOT_FOUND` when unpublished.
- `GET /api/v1/bookings/quotes/{id}` — **JWT required (`ROLE_CUSTOMER`)**, `Cache-Control: no-store`. Retrieve authoritative quote by UUID.

## 5. Idempotent Booking Confirmation (`BookingConfirmationController`)
- `POST /api/v1/bookings/confirm` — **JWT required (`ROLE_CUSTOMER`)**, `Cache-Control: no-store`. Request: `{ quoteId: UUID, idempotencyKey: string }`. Response: `{ bookingId: long, status: string, quoteId: string, createdAt: Instant }`. Returns `503 CONFIRMATION_POLICY_UNAPPROVED` when policy gate is not approved, `409 CONFLICT` on idempotency conflict or expired quote.

## 6. Promotional Banners (`BannerDeliveryController`)
- `GET /api/v1/promotions/banners?placement={placement}` — **Public (no JWT required)**, `Cache-Control: no-store`. Supported `placement` values: `CUSTOMER_HOME`, `SERVICE_DETAILS`, `BOOKING`. Returns active, in-window banners sorted by `displayOrder`.
- `GET /api/v1/promotions/banners/{id}/image` — **Public (no JWT required)** (supports `?v=`, `If-None-Match`, `HEAD`).

## 7. Offer Eligibility (`OfferEligibilityController`)
- `POST /api/v1/promotions/offers/eligibility` — **JWT required (`ROLE_CUSTOMER`)**, `Cache-Control: no-store`. Request: `{ categoryId?, taskId?, bookingMode?: "INSTANT" | "SCHEDULED", scheduledAt?, quoteId?: UUID }`. Response: array of offers with `eligibility: { status: "ELIGIBLE" | "INELIGIBLE", reason?: string }`.

## 8. Customer & Helper Historical Pricing
- Customer Bill: `GET /api/v1/bookings/{id}/bill` (**JWT required**, `BookingBillController` -> `BookingBillResponse`).
- Helper Earnings: `GET /api/v1/helpers/me/earnings` (**JWT required**, `HelperEarningsController` -> `HelperEarningsResponse`).
