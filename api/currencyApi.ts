import axios from 'axios';
import { CurrencyCode } from '../services/forexApi';
import { fetchRates as fallbackRates } from '../services/forexApi';

const cache: Record<string, { ts: number; data: any }> = {};
const TTL_MS = 1000 * 60 * 10;

export async function fetchCurrencyLatest(base: CurrencyCode): Promise<{ base: string; results: Record<string, number>; updated?: string }> {
	const key = `curr-${base}`;
	const now = Date.now();
	if (cache[key] && now - cache[key].ts < TTL_MS) return cache[key].data;
	try {
		// This assumes a backend proxy or a direct URL returning the specified JSON shape.
		// Replace with your actual conversion API endpoint if different.
		// Example placeholder: https://your-currency-api/latest?base=INR
		const url = `https://v6.exchangerate-api.com/v6/dcaad456d0-888f4a0484-t1qvod/latest/${base}`;
		const { data } = await axios.get(url, { timeout: 8000 });
		const results = data?.conversion_rates || {};
		const normalized = { base, results, updated: new Date().toISOString() };
		cache[key] = { ts: now, data: normalized };
		return normalized;
	} catch {
		const rates = await fallbackRates(base);
		const normalized = { base, results: rates as Record<string, number>, updated: new Date().toISOString() };
		cache[key] = { ts: now, data: normalized };
		return normalized;
	}
}
