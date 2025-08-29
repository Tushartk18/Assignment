import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WatchItem {
	id: string; // e.g., gold-24K, silver-Pure
	metalId: string; // gold, silver, platinum
	label: string; // Gold 24K
}

export interface WatchlistState {
	items: Record<string, WatchItem>;
}

const initialState: WatchlistState = {
	items: {},
};

const watchlistSlice = createSlice({
	name: 'watchlist',
	initialState,
	reducers: {
		toggleWatch(state, action: PayloadAction<WatchItem>) {
			const id = action.payload.id;
			if (state.items[id]) {
				delete state.items[id];
			} else {
				state.items[id] = action.payload;
			}
		},
		hydrate(_state, action: PayloadAction<WatchlistState>) {
			return action.payload;
		},
	},
});

export const { toggleWatch } = watchlistSlice.actions;
export default watchlistSlice.reducer;
