import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { router } from 'expo-router';

export const WatchlistSection: React.FC = () => {
	const items = useSelector((s: RootState) => Object.values(s.watchlist.items));

	if (items.length === 0) return null;

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Watchlist</Text>
			{items.map(item => (
				<TouchableOpacity key={item.id} style={styles.row} onPress={() => router.push({ pathname: '/metal-details', params: { id: item.metalId }})}>
					<Text style={styles.label}>{item.label}</Text>
				</TouchableOpacity>
			))}
		</View>
	);
};

const styles = StyleSheet.create({
	container: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E0E0E0' },
	title: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
	row: { paddingVertical: 10 },
	label: { fontSize: 14, color: '#333' },
});
