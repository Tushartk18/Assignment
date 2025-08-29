import { configureStore, combineReducers } from '@reduxjs/toolkit';
import preferencesReducer from './slices/preferencesSlice';
import watchlistReducer from './slices/watchlistSlice';
import alertsReducer from './slices/alertsSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThunkAction, Action } from '@reduxjs/toolkit';

const PERSIST_KEY = 'metals-tracker-state-v1';

const rootReducer = combineReducers({
	preferences: preferencesReducer,
	watchlist: watchlistReducer,
	alerts: alertsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const store = configureStore({
	reducer: rootReducer,
});

export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<
	ReturnType,
	RootState,
	unknown,
	Action<string>
>;

// Simple persistence (load on app start). Consumers should call loadPersistedState() before use.
export async function loadPersistedState() {
	try {
		const json = await AsyncStorage.getItem(PERSIST_KEY);
		if (json) {
			const state = JSON.parse(json);
			// Hydrate slices selectively
			if (state.preferences) store.dispatch({ type: 'preferences/hydrate', payload: state.preferences });
			if (state.watchlist) store.dispatch({ type: 'watchlist/hydrate', payload: state.watchlist });
			if (state.alerts) store.dispatch({ type: 'alerts/hydrate', payload: state.alerts });
		}
	} catch (e) {
		// no-op
	}
}

let saveTimeout: any;
store.subscribe(() => {
	clearTimeout(saveTimeout);
	saveTimeout = setTimeout(async () => {
		try {
			const state: RootState = store.getState();
			await AsyncStorage.setItem(
				PERSIST_KEY,
				JSON.stringify({
					preferences: state.preferences,
					watchlist: state.watchlist,
					alerts: state.alerts,
				})
			);
		} catch {}
	}, 300);
});
