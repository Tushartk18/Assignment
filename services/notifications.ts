import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldShowAlert: true,
		shouldPlaySound: false,
		shouldSetBadge: false,
	}),
});

export async function initNotifications() {
	if (Platform.OS === 'android') {
		await Notifications.setNotificationChannelAsync('default', {
			name: 'default',
			importance: Notifications.AndroidImportance.DEFAULT,
		});
	}
	const { status } = await Notifications.requestPermissionsAsync();
	return status === 'granted';
}

export async function sendPriceAlert(title: string, body: string) {
	await Notifications.scheduleNotificationAsync({
		content: { title, body },
		trigger: null,
	});
}
