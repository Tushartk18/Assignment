import axios from 'axios';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'AED' | 'GBP' | 'JPY' | 'AUD' | 'CAD';

let cacheRates: { [base in CurrencyCode]?: Record<CurrencyCode, number> } = {};
let lastFetched: { [base in CurrencyCode]?: number } = {};
const CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes

const DESIRED: CurrencyCode[] = ['USD','INR','EUR','AED','GBP','JPY','AUD','CAD'];

// ExchangeRate-API
const EX_BASE = 'https://v6.exchangerate-api.com/v6';
const EX_KEY = 'dcaad456d0-888f4a0484-t1qvod';

export async function fetchRates(base: CurrencyCode): Promise<Record<CurrencyCode, number>> {
	const now = Date.now();
	if (cacheRates[base] && lastFetched[base] && now - (lastFetched[base] as number) < CACHE_TTL_MS) {
		return cacheRates[base] as Record<CurrencyCode, number>;
	}
	try {
		// Endpoint format: /v6/{key}/latest/{base}
		const url = `${EX_BASE}/${EX_KEY}/latest/${base}`;
		const { data } = await axios.get(url, { timeout: 8000 });
		const incoming: Record<string, number> | undefined = data?.conversion_rates;
		const previous = cacheRates[base];
		const rates: Record<CurrencyCode, number> = DESIRED.reduce((acc, cur) => {
			const fromApi = (incoming && typeof incoming[cur] === 'number') ? incoming[cur] : undefined;
			const fromPrev = previous ? previous[cur] : undefined;
			acc[cur] = typeof fromApi === 'number' ? fromApi : (typeof fromPrev === 'number' ? fromPrev : (cur === base ? 1 : 1));
			return acc;
		}, {} as Record<CurrencyCode, number>);
		cacheRates[base] = rates;
		lastFetched[base] = now;
		return rates;
	} catch (_err) {
		// On failure, keep previous cache or identity mapping
		if (cacheRates[base]) return cacheRates[base] as Record<CurrencyCode, number>;
		const identity: Record<CurrencyCode, number> = DESIRED.reduce((acc, cur) => {
			acc[cur] = cur === base ? 1 : 1;
			return acc;
		}, {} as Record<CurrencyCode, number>);
		cacheRates[base] = identity;
		lastFetched[base] = now;
		return identity;
	}
}

export async function convertAmount(amount: number, from: CurrencyCode, to: CurrencyCode): Promise<number> {
	if (from === to) return amount;
	try {
		const rates = await fetchRates(from);
		const rate = rates[to];
		if (typeof rate !== 'number' || !isFinite(rate) || rate <= 0) return amount;
		return Math.round(amount * rate * 100) / 100;
	} catch {
		return amount;
	}
}
