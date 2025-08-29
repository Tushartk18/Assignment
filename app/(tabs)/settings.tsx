import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Switch } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { setTheme } from '../../redux/slices/preferencesSlice';
import { CurrencyDropdown } from '../../components/CurrencyDropdown';

export default function SettingsScreen() {
	const dispatch = useDispatch();
	const theme = useSelector((s: RootState) => s.preferences.theme);
	const isDark = theme === 'dark';

	return (
		<SafeAreaView style={styles.container}>
			<Text style={styles.title}>Settings</Text>

			<View style={styles.card}>
				<Text style={styles.sectionTitle}>Appearance</Text>
				<View style={styles.row}>
					<Text style={styles.label}>Dark Mode</Text>
					<Switch value={isDark} onValueChange={(v) => dispatch(setTheme(v ? 'dark' : 'light'))} />
				</View>
			</View>

			<View style={styles.card}>
				<Text style={styles.sectionTitle}>Currency</Text>
				<CurrencyDropdown />
			</View>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#F8F9FA', padding: 16 },
	title: { fontSize: 24, fontWeight: '800', marginBottom: 16 },
	card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E0E0E0' },
	sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
	row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
	label: { fontSize: 14 },
});
