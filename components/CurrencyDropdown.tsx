import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useDispatch, useSelector } from 'react-redux';
import { setCurrency, CurrencyCode } from '../redux/slices/preferencesSlice';
import type { RootState } from '../redux/store';
import { fetchRates } from '../services/forexApi';

export const CurrencyDropdown: React.FC = () => {
	const dispatch = useDispatch();
	const currency = useSelector((s: RootState) => s.preferences.currency);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		(async () => {
			setLoading(true);
			try { await fetchRates(currency); } finally { setLoading(false); }
		})();
	}, [currency]);

	return (
		<View style={styles.container}>
			<View style={styles.row}>
				<Text style={styles.label}>Currency</Text>
				{loading && <ActivityIndicator size="small" color="#007AFF" />}
			</View>
			<View style={styles.pickerWrapper}>
				<Picker
					selectedValue={currency}
					onValueChange={(val) => dispatch(setCurrency(val as CurrencyCode))}
					style={styles.picker}
				>
					<Picker.Item label="USD" value="USD" />
					<Picker.Item label="INR" value="INR" />
					<Picker.Item label="EUR" value="EUR" />
					<Picker.Item label="AED" value="AED" />
					<Picker.Item label="GBP" value="GBP" />
					<Picker.Item label="JPY" value="JPY" />
					<Picker.Item label="AUD" value="AUD" />
					<Picker.Item label="CAD" value="CAD" />
				</Picker>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: { marginBottom: 12 },
	row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
	label: { fontSize: 12, color: '#666', marginBottom: 6 },
	pickerWrapper: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0' },
	picker: { height: 44 },
});
