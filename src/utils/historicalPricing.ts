import type {
    DynamicPriceBreakdown,
} from '../types/dynamicPricing';

import type {
    ServicePricingModel,
} from '../types/dynamicBooking';

import {
    isDynamicPriceBreakdown,
} from './dynamicQuoteValidation.ts';

export type HistoricalPricingResult =
    | {
        status: 'LEGACY';
    }
    | {
        status: 'INVALID';
    }
    | {
        status: 'VALID';
        pricingModel: ServicePricingModel;
        breakdown: DynamicPriceBreakdown;
    };

export function resolveHistoricalPricing(
    value: unknown
): HistoricalPricingResult {
    if (value === null || value === undefined) {
        return { status: 'LEGACY' };
    }

    if (
        typeof value !== 'object' ||
        Array.isArray(value)
    ) {
        return { status: 'INVALID' };
    }

    const snapshot = value as Record<string, unknown>;

    const pricingModel = snapshot.pricingModel;

    if (
        pricingModel !== 'HOURLY' &&
        pricingModel !== 'FIXED' &&
        pricingModel !== 'QUANTITY' &&
        pricingModel !== 'PACKAGE'
    ) {
        return { status: 'INVALID' };
    }

    if (
        typeof snapshot.quoteId !== 'string' ||
        snapshot.quoteId.trim().length === 0
    ) {
        return { status: 'INVALID' };
    }

    if (
        !isDynamicPriceBreakdown(snapshot.breakdown) ||
        snapshot.breakdown.currency !== 'INR'
    ) {
        return { status: 'INVALID' };
    }

    return {
        status: 'VALID',
        pricingModel,
        breakdown: snapshot.breakdown,
    };
}
function normalizeComparisonValue(value: unknown): unknown {
    if (Array.isArray(value)) {
        return value.map(normalizeComparisonValue);
    }

    if (value !== null && typeof value === 'object') {
        const record = value as Record<string, unknown>;

        return Object.fromEntries(
            Object.keys(record)
                .sort()
                .map((key) => [
                    key,
                    normalizeComparisonValue(record[key]),
                ])
        );
    }

    return value;
}

export function resolveHistoricalPricingAliases(
    camelCase: unknown,
    snakeCase: unknown
): HistoricalPricingResult {
    if (camelCase == null) {
        return resolveHistoricalPricing(snakeCase);
    }

    if (snakeCase == null) {
        return resolveHistoricalPricing(camelCase);
    }

    const camelResult = resolveHistoricalPricing(camelCase);
    const snakeResult = resolveHistoricalPricing(snakeCase);

    if (
        camelResult.status !== 'VALID' ||
        snakeResult.status !== 'VALID'
    ) {
        return { status: 'INVALID' };
    }

    const camelSnapshot = camelCase as Record<string, unknown>;
    const snakeSnapshot = snakeCase as Record<string, unknown>;

    if (
        camelSnapshot.quoteId !== snakeSnapshot.quoteId ||
        camelResult.pricingModel !== snakeResult.pricingModel ||
        JSON.stringify(
            normalizeComparisonValue(camelResult.breakdown)
        ) !==
        JSON.stringify(
            normalizeComparisonValue(snakeResult.breakdown)
        )
    ) {
        return { status: 'INVALID' };
    }

    return camelResult;
}