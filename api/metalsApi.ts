import axios from 'axios';

const API_KEY = 'sk_0Dc03BFD941F2cD5cf2d4c47828B25a0cb8Fb5DfA3E88cB9';
const METALS_BASE = 'https://metals.g.apised.com/v1/latest';
const GOLD_BASE = 'https://gold.g.apised.com/v1/latest';

export interface MetalsResponse {
	updated?: string;
	results?: Record<string, { price: number } | number> | any;
}

const cache: Record<string, { ts: number; data: any }> = {};
const TTL_MS = 1000 * 60 * 2; // 2 minutes

async function getWithCache(url: string, params: Record<string, any>) {
	const key = `${url}|${JSON.stringify(params)}`;
	const now = Date.now();
	if (cache[key] && now - cache[key].ts < TTL_MS) return cache[key].data;
	const { data } = await axios.get(url, {
		headers: { 'x-api-key': API_KEY },
		params,
		timeout: 8000,
	});
	cache[key] = { ts: now, data };
	return data;
}

export async function fetchMetalsLatest(symbols: string[], baseCurrency: string = 'USD') {
	return getWithCache(METALS_BASE, { symbols: symbols.join(','), base_currency: baseCurrency });
}

export async function fetchGoldLatest({
	metals = ['XAU','XAG','XPT','XPD'],
	baseCurrency = 'USD',
	currencies = ['USD','EUR','GBP','AED'],
	weightUnit = 'ounce',
}: {
	metals?: string[];
	baseCurrency?: string;
	currencies?: string[];
	weightUnit?: 'gram' | 'ounce';
}) {
	return getWithCache(GOLD_BASE, {
		metals: metals.join(','),
		base_currency: baseCurrency,
		currencies: currencies.join(','),
		weight_unit: weightUnit,
	});
}
