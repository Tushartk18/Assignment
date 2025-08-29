import { CurrencyCode } from '../services/forexApi';
import { fetchRates as fetchApiRates } from '../services/forexApi';

// Mock fallback rates relative to USD (last-known/baked-in approximations)
const MOCK_RATES_USD: Record<CurrencyCode, number> = {
	USD: 1,
	INR: 83,
	EUR: 0.92,
	AED: 3.67,
	GBP: 0.79,
	JPY: 151,
	AUD: 1.51,
	CAD: 1.37,
};

// Simple in-memory cache keyed by base
const cache: { [base in CurrencyCode]?: { rates: Record<CurrencyCode, number>; ts: number } } = {};
const TTL_MS = 1000 * 60 * 10; // 10 minutes

export async function getRates(base: CurrencyCode): Promise<Record<CurrencyCode, number>> {
	const now = Date.now();
	const hit = cache[base];
	if (hit && now - hit.ts < TTL_MS) return hit.rates;
	try {
		const rates = await fetchApiRates(base);
		cache[base] = { rates, ts: now };
		return rates;
	} catch {
		// Build rates from mock table; if base is not USD, derive via cross rate
		const baseToUsd = 1 / (MOCK_RATES_USD[base] || 1);
		const derived: Record<CurrencyCode, number> = Object.keys(MOCK_RATES_USD).reduce((acc, cur) => {
			const c = cur as CurrencyCode;
			acc[c] = (MOCK_RATES_USD[c] || 1) * baseToUsd;
			return acc;
		}, {} as Record<CurrencyCode, number>);
		cache[base] = { rates: derived, ts: now };
		return derived;
	}
}

export async function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): Promise<number> {
	if (from === to) return amount;
	const rates = await getRates(from);
	const rate = rates[to] || 1;
	return amount * rate;
}

export function formatCurrency(amount: number, code: CurrencyCode): string {
	const noDecimals = code === 'INR' || code === 'JPY';
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: code,
		minimumFractionDigits: noDecimals ? 0 : 2,
		maximumFractionDigits: noDecimals ? 0 : 2,
	}).format(amount);
}
