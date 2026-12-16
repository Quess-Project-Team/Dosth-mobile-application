import type {
    PromotionalBanner,
    PromotionAction,
    PromotionPlacement,
    BookingOffer,
    BookingOfferEligibility,
    OfferDiscount,
} from '../types/dynamicPromotions';

const isRecord = (
    value: unknown
): value is Record<string, unknown> => (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
);

const isNonEmptyString = (
    value: unknown
): value is string => (
    typeof value === 'string' &&
    value.trim().length > 0
);

const isIdentifier = (
    value: unknown
): value is string => (
    isNonEmptyString(value) &&
    value === value.trim() &&
    ![
        '__proto__',
        'constructor',
        'prototype',
    ].includes(value)
);

const isPositiveInteger = (
    value: unknown
): value is number => (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value > 0
);

const isOptionalString = (
    value: unknown
): boolean => (
    value === undefined ||
    value === null ||
    typeof value === 'string'
);

const isOptionalDisplayOrder = (
    value: unknown
): boolean => (
    value === undefined ||
    value === null ||
    (
        typeof value === 'number' &&
        Number.isSafeInteger(value)
    )
);

const isMoneyAmount = (
    value: unknown
): value is number => (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value > 0
);

const parseTimestamp = (
    value: unknown
): number | null => {
    if (typeof value !== 'string') {
        return null;
    }

    const match =
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/
            .exec(value);

    if (!match) {
        return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6]);
    const timezone = match[7];

    if (
        year < 1000 ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        hour > 23 ||
        minute > 59 ||
        second > 59
    ) {
        return null;
    }

    const daysInMonth = new Date(
        Date.UTC(year, month, 0)
    ).getUTCDate();

    if (day > daysInMonth) {
        return null;
    }

    if (timezone !== 'Z') {
        const offsetHour = Number(
            timezone.slice(1, 3)
        );

        const offsetMinute = Number(
            timezone.slice(4, 6)
        );

        if (
            offsetHour > 14 ||
            offsetMinute > 59 ||
            (
                offsetHour === 14 &&
                offsetMinute !== 0
            )
        ) {
            return null;
        }
    }

    const timestamp = Date.parse(value);

    return Number.isFinite(timestamp)
        ? timestamp
        : null;
};

const isValidPromotionWindow = (
    startsAt: unknown,
    endsAt: unknown
): boolean => {
    const start = startsAt == null
        ? null
        : parseTimestamp(startsAt);

    const end = endsAt == null
        ? null
        : parseTimestamp(endsAt);

    if (
        (startsAt != null && start === null) ||
        (endsAt != null && end === null)
    ) {
        return false;
    }

    return (
        start === null ||
        end === null ||
        end > start
    );
};

export const isPromotionCurrentlyActive = (
    promotion: {
        active: boolean;
        startsAt?: string | null;
        endsAt?: string | null;
    },
    now: number = Date.now()
): boolean => {
    if (
        promotion.active !== true ||
        !Number.isFinite(now) ||
        !isValidPromotionWindow(
            promotion.startsAt,
            promotion.endsAt
        )
    ) {
        return false;
    }

    const start = parseTimestamp(
        promotion.startsAt
    );

    const end = parseTimestamp(
        promotion.endsAt
    );

    return (
        (start === null || now >= start) &&
        (end === null || now < end)
    );
};

export const isPromotionPlacement = (
    value: unknown
): value is PromotionPlacement => (
    value === 'CUSTOMER_HOME' ||
    value === 'SERVICE_DETAILS' ||
    value === 'BOOKING'
);

export const isPromotionAction = (
    value: unknown
): value is PromotionAction => {
    if (!isRecord(value)) {
        return false;
    }

    switch (value.type) {
        case 'NONE':
            return true;

        case 'CATEGORY':
            return isPositiveInteger(
                value.categoryId
            );

        case 'SERVICE':
            return (
                isPositiveInteger(value.categoryId) &&
                isPositiveInteger(value.taskId)
            );

        case 'OFFER':
            return isIdentifier(value.offerId);

        default:
            return false;
    }
};

export const isPromotionalBanner = (
    value: unknown
): value is PromotionalBanner => {
    if (!isRecord(value)) {
        return false;
    }

    return (
        isIdentifier(value.id) &&
        isNonEmptyString(value.title) &&
        isOptionalString(value.description) &&
        isOptionalString(value.imageUrl) &&
        isOptionalString(
            value.accessibilityLabel
        ) &&
        isPromotionPlacement(value.placement) &&
        typeof value.active === 'boolean' &&
        isOptionalDisplayOrder(
            value.displayOrder
        ) &&
        isValidPromotionWindow(
            value.startsAt,
            value.endsAt
        ) &&
        isPromotionAction(value.action)
    );
};

export const isOfferDiscount = (
    value: unknown
): value is OfferDiscount => {
    if (!isRecord(value)) {
        return false;
    }

    switch (value.type) {
        case 'PERCENTAGE':
            return (
                typeof value.percentage === 'number' &&
                Number.isFinite(value.percentage) &&
                value.percentage > 0 &&
                value.percentage <= 100 &&
                (
                    value.maximumDiscountMinor == null ||
                    isMoneyAmount(
                        value.maximumDiscountMinor
                    )
                )
            );

        case 'FIXED_AMOUNT':
            return (
                isMoneyAmount(value.amountMinor) &&
                typeof value.currency === 'string' &&
                /^[A-Z]{3}$/.test(value.currency)
            );

        default:
            return false;
    }
};

const isOptionalTerms = (
    value: unknown
): boolean => (
    value == null ||
    (
        Array.isArray(value) &&
        Array.from(value).every(
            isNonEmptyString
        )
    )
);

export const isBookingOffer = (
    value: unknown
): value is BookingOffer => {
    if (!isRecord(value)) {
        return false;
    }

    return (
        isIdentifier(value.id) &&
        isNonEmptyString(value.title) &&
        isOptionalString(value.description) &&
        isOptionalString(value.imageUrl) &&
        isOptionalTerms(value.terms) &&
        typeof value.active === 'boolean' &&
        isOptionalDisplayOrder(
            value.displayOrder
        ) &&
        isValidPromotionWindow(
            value.startsAt,
            value.endsAt
        ) &&
        isOfferDiscount(value.discount)
    );
};

export const isBookingOfferEligibility = (
    value: unknown
): value is BookingOfferEligibility => {
    if (!isRecord(value)) {
        return false;
    }

    return (
        isBookingOffer(value.offer) &&
        (
            value.status === 'ELIGIBLE' ||
            value.status === 'INELIGIBLE' ||
            value.status === 'UNKNOWN'
        ) &&
        isOptionalString(value.reason)
    );
};

const compareDisplayOrder = (
    first: {
        id: string;
        displayOrder?: number | null;
    },
    second: {
        id: string;
        displayOrder?: number | null;
    }
): number => (
    (first.displayOrder ?? 0) -
    (second.displayOrder ?? 0) ||
    first.id.localeCompare(second.id)
);

const getUniqueItems = <T>(
    items: T[],
    getId: (item: T) => string
): T[] => {
    const counts = new Map<string, number>();

    for (const item of items) {
        const id = getId(item);

        counts.set(
            id,
            (counts.get(id) ?? 0) + 1
        );
    }

    return items.filter(
        item => counts.get(getId(item)) === 1
    );
};

export const getActivePromotionalBanners = (
    value: unknown,
    placement: PromotionPlacement,
    now: number = Date.now()
): PromotionalBanner[] => {
    if (
        !Array.isArray(value) ||
        !isPromotionPlacement(placement) ||
        !Number.isFinite(now)
    ) {
        return [];
    }

    const validBanners = value.filter(
        isPromotionalBanner
    );

    return getUniqueItems(
        validBanners,
        banner => banner.id
    )
        .filter(
            banner =>
                banner.placement === placement &&
                isPromotionCurrentlyActive(
                    banner,
                    now
                )
        )
        .sort(compareDisplayOrder);
};

export const getAvailableBookingOffers = (
    value: unknown,
    now: number = Date.now()
): BookingOfferEligibility[] => {
    if (
        !Array.isArray(value) ||
        !Number.isFinite(now)
    ) {
        return [];
    }

    const validOffers = value.filter(
        isBookingOfferEligibility
    );

    return getUniqueItems(
        validOffers,
        item => item.offer.id
    )
        .filter(
            item =>
                isPromotionCurrentlyActive(
                    item.offer,
                    now
                ) &&
                (
                    item.offer.discount.type !==
                    'FIXED_AMOUNT' ||
                    item.offer.discount.currency ===
                    'INR'
                )
        )
        .sort(
            (first, second) =>
                compareDisplayOrder(
                    first.offer,
                    second.offer
                )
        );
};

export const isBookingOfferSelectable = (
    value: unknown,
    now: number = Date.now()
): boolean => (
    isBookingOfferEligibility(value) &&
    value.status === 'ELIGIBLE' &&
    isPromotionCurrentlyActive(
        value.offer,
        now
    ) &&
    (
        value.offer.discount.type !==
        'FIXED_AMOUNT' ||
        value.offer.discount.currency === 'INR'
    )
);

export const getEligibleBookingOffers = (
    value: unknown,
    now: number = Date.now()
): BookingOfferEligibility[] => (
    getAvailableBookingOffers(value, now)
        .filter(
            item =>
                isBookingOfferSelectable(item, now)
        )
);

export const resolveSelectedBookingOffer = (
    selectedOfferId: string | null,
    offers: unknown,
    now: number = Date.now()
): string | null => {
    if (!isIdentifier(selectedOfferId)) {
        return null;
    }

    const eligibleOffers =
        getEligibleBookingOffers(offers, now);

    return eligibleOffers.some(
        item => item.offer.id === selectedOfferId
    )
        ? selectedOfferId
        : null;
};