import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'system' | 'light' | 'dark';
export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'AED' | 'GBP' | 'JPY' | 'AUD' | 'CAD';

export interface PreferencesState {
	currency: CurrencyCode;
	theme: ThemeMode;
	goldCarat: '24K' | '22K' | '18K';
	silverGrade: 'Pure' | 'Sterling';
}

const initialState: PreferencesState = {
	currency: 'INR',
	theme: 'system',
	goldCarat: '24K',
	silverGrade: 'Pure',
};

const preferencesSlice = createSlice({
	name: 'preferences',
	initialState,
	reducers: {
		setCurrency(state, action: PayloadAction<CurrencyCode>) {
			state.currency = action.payload;
		},
		setTheme(state, action: PayloadAction<ThemeMode>) {
			state.theme = action.payload;
		},
		setGoldCarat(state, action: PayloadAction<'24K' | '22K' | '18K'>) {
			state.goldCarat = action.payload;
		},
		setSilverGrade(state, action: PayloadAction<'Pure' | 'Sterling'>) {
			state.silverGrade = action.payload;
		},
		hydrate(_state, action: PayloadAction<PreferencesState>) {
			return action.payload;
		},
	},
});

export const { setCurrency, setTheme, setGoldCarat, setSilverGrade } = preferencesSlice.actions;
export default preferencesSlice.reducer;
