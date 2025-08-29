import { Stack } from 'expo-router';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { store, loadPersistedState } from '../redux/store';
import { initNotifications } from '../services/notifications';
import { useEffectiveColorScheme } from '../utils/theme';

function InnerLayout() {
	const scheme = useEffectiveColorScheme();

	useEffect(() => {
		SystemUI.setBackgroundColorAsync(scheme === 'dark' ? '#000' : '#fff');
	}, [scheme]);

	return (
		<Stack>
			<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
			<Stack.Screen name="metal-details" options={{ headerShown: false }} />
		</Stack>
	);
}

export default function RootLayout() {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		(async () => {
			await loadPersistedState();
			await initNotifications();
			setReady(true);
		})();
	}, []);

	if (!ready) return null;

	return (
		<Provider store={store}>
			<InnerLayout />
		</Provider>
	);
}
