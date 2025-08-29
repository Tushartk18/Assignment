import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PriceAlert {
	id: string; // e.g., gold-24K-USD-<60k
	metalId: string; // gold
	variant: string; // 24K, Pure
	currency: string; // USD, INR
	operator: 'lt' | 'gt';
	threshold: number; // numeric threshold in selected currency
}

export interface AlertsState {
	alerts: Record<string, PriceAlert>;
}

const initialState: AlertsState = {
	alerts: {},
};

const alertsSlice = createSlice({
	name: 'alerts',
	initialState,
	reducers: {
		upsertAlert(state, action: PayloadAction<PriceAlert>) {
			state.alerts[action.payload.id] = action.payload;
		},
		removeAlert(state, action: PayloadAction<string>) {
			delete state.alerts[action.payload];
		},
		hydrate(_state, action: PayloadAction<AlertsState>) {
			return action.payload;
		},
	},
});

export const { upsertAlert, removeAlert } = alertsSlice.actions;
export default alertsSlice.reducer;
