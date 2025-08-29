import axios from 'axios';
import { fetchMetalsLatest, fetchGoldLatest } from '../api/metalsApi';

export interface MetalPrice {
  id: string;
  name: string;
  symbol: string;
  currentPrice: number;
  unit: string;
  grade: string;
  lastUpdated: string;
  change24h: number;
  changePercent24h: number;
}

export interface HistoricalData {
  date: string;
  price: number;
}

export interface MetalDetails extends MetalPrice {
  historicalData: HistoricalData[];
}

// ===== Live API integration via new Metals/Gold endpoints =====
const LIVE_SYMBOLS = ['XAU','XAG','XPT','XPD','XCU','NI','ZNC','ALU','LEAD'] as const;

type LiveSymbol = typeof LIVE_SYMBOLS[number];

const idMap: Record<string, { id: string; name: string; grade: string; symbol: string }> = {
	XAU: { id: 'gold', name: 'Gold', grade: '24K', symbol: 'Au' },
	XAG: { id: 'silver', name: 'Silver', grade: '999', symbol: 'Ag' },
	XPT: { id: 'platinum', name: 'Platinum', grade: '999.5', symbol: 'Pt' },
	XPD: { id: 'palladium', name: 'Palladium', grade: '999.5', symbol: 'Pd' },
	XCU: { id: 'copper', name: 'Copper', grade: 'Grade A', symbol: 'Cu' },
	NI: { id: 'nickel', name: 'Nickel', grade: '99.8%', symbol: 'Ni' },
	ZNC: { id: 'zinc', name: 'Zinc', grade: 'Special High Grade', symbol: 'Zn' },
	ALU: { id: 'aluminum', name: 'Aluminum', grade: '99.7%', symbol: 'Al' },
	LEAD: { id: 'lead', name: 'Lead', grade: '99.97%', symbol: 'Pb' },
};

async function fetchLiveMetals(): Promise<MetalPrice[] | null> {
	try {
		const metalsRes = await fetchMetalsLatest(LIVE_SYMBOLS as unknown as string[], 'USD');
		const goldRes = await fetchGoldLatest({ metals: ['XAU','XAG','XPT','XPD'], baseCurrency: 'USD', currencies: ['USD'], weightUnit: 'ounce' });
		const nowIso = new Date().toISOString();
		const out: Record<string, MetalPrice> = {};
		// Normalize metals response
		const metalsResults = (metalsRes?.results || metalsRes?.data || {}) as Record<string, any>;
		for (const k of Object.keys(metalsResults)) {
			const meta = idMap[k];
			if (!meta) continue;
			const price = typeof metalsResults[k]?.price === 'number' ? metalsResults[k].price : (typeof metalsResults[k] === 'number' ? metalsResults[k] : NaN);
			if (!isFinite(price)) continue;
			out[meta.id] = {
				id: meta.id,
				name: meta.name,
				symbol: meta.symbol,
				currentPrice: Math.round(price * 100) / 100,
				unit: 'USD/oz',
				grade: meta.grade,
				lastUpdated: nowIso,
				change24h: 0,
				changePercent24h: 0,
			};
		}
		// Optionally merge gold API results if present (could include different weight units; we keep USD/oz baseline)
		return Object.values(out);
	} catch {
		return null;
	}
}

// ===== Mock data for metals & historical generator (fallback) =====
const metalsData: MetalDetails[] = [
  {
    id: 'gold',
    name: 'Gold',
    symbol: 'Au',
    currentPrice: 2345.67,
    unit: 'USD/oz',
    grade: '24K',
    lastUpdated: new Date().toISOString(),
    change24h: 12.45,
    changePercent24h: 0.53,
    historicalData: generateHistoricalData(2345.67, 30)
  },
  {
    id: 'silver',
    name: 'Silver',
    symbol: 'Ag',
    currentPrice: 28.45,
    unit: 'USD/oz',
    grade: '999',
    lastUpdated: new Date().toISOString(),
    change24h: -0.23,
    changePercent24h: -0.80,
    historicalData: generateHistoricalData(28.45, 30)
  },
  {
    id: 'platinum',
    name: 'Platinum',
    symbol: 'Pt',
    currentPrice: 987.32,
    unit: 'USD/oz',
    grade: '999.5',
    lastUpdated: new Date().toISOString(),
    change24h: 8.76,
    changePercent24h: 0.89,
    historicalData: generateHistoricalData(987.32, 30)
  },
  {
    id: 'palladium',
    name: 'Palladium',
    symbol: 'Pd',
    currentPrice: 1456.78,
    unit: 'USD/oz',
    grade: '999.5',
    lastUpdated: new Date().toISOString(),
    change24h: -15.43,
    changePercent24h: -1.05,
    historicalData: generateHistoricalData(1456.78, 30)
  },
  {
    id: 'rhodium',
    name: 'Rhodium',
    symbol: 'Rh',
    currentPrice: 3456.89,
    unit: 'USD/oz',
    grade: '999.5',
    lastUpdated: new Date().toISOString(),
    change24h: 45.67,
    changePercent24h: 1.34,
    historicalData: generateHistoricalData(3456.89, 30)
  },
  {
    id: 'iridium',
    name: 'Iridium',
    symbol: 'Ir',
    currentPrice: 5678.90,
    unit: 'USD/oz',
    grade: '999.5',
    lastUpdated: new Date().toISOString(),
    change24h: 23.45,
    changePercent24h: 0.41,
    historicalData: generateHistoricalData(5678.90, 30)
  }
];

function generateHistoricalData(currentPrice: number, days: number): HistoricalData[] {
  const data: HistoricalData[] = [];
  const basePrice = currentPrice * (0.95 + Math.random() * 0.1);
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const volatility = 0.02;
    const randomChange = (Math.random() - 0.5) * volatility;
    const price = basePrice * (1 + randomChange);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(price * 100) / 100
    });
  }
  
  return data;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class MetalApiService {
  static async getAllMetals(): Promise<MetalPrice[]> {
    const live = await fetchLiveMetals();
    if (live && live.length) return live;
    await delay(300);
    return metalsData.map(({ historicalData, ...metal }) => metal);
  }

  static async getMetalDetails(id: string): Promise<MetalDetails | null> {
    const live = await fetchLiveMetals();
    const foundLive = live?.find(m => m.id === id);
    if (foundLive) {
      const mockHist = metalsData.find(m => m.id === id)?.historicalData || generateHistoricalData(foundLive.currentPrice, 30);
      return { ...foundLive, historicalData: mockHist } as MetalDetails;
    }
    await delay(200);
    return metalsData.find(metal => metal.id === id) || null;
  }

  static async getHistoricalData(id: string, days: number): Promise<HistoricalData[]> {
    await delay(150);
    const metal = metalsData.find(m => m.id === id);
    if (!metal) return [];
    return metal.historicalData.slice(-days);
  }
}
