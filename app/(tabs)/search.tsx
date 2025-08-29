import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, FlatList, TouchableOpacity } from 'react-native';
import { MetalApiService, MetalPrice } from '../../services/metalApi';
import { router } from 'expo-router';

export default function SearchScreen() {
	const [query, setQuery] = useState('');
	const [metals, setMetals] = useState<MetalPrice[]>([]);

	useEffect(() => { (async () => setMetals(await MetalApiService.getAllMetals()))(); }, []);

	const results = useMemo(() => {
		const q = query.toLowerCase();
		if (!q) return [] as MetalPrice[];
		return metals.filter(m =>
			m.name.toLowerCase().includes(q) ||
			m.symbol.toLowerCase().includes(q) ||
			m.grade.toLowerCase().includes(q)
		);
	}, [query, metals]);

	return (
		<SafeAreaView style={styles.container}>
			<Text style={styles.title}>Search</Text>
			<TextInput
				placeholder="Search by metal, carat, or symbol"
				style={styles.input}
				value={query}
				onChangeText={setQuery}
			/>
			<FlatList
				data={results}
				keyExtractor={(item) => item.id}
				renderItem={({ item }) => (
					<TouchableOpacity style={styles.row} onPress={() => router.push({ pathname: '/metal-details', params: { id: item.id }})}>
						<Text style={styles.rowTitle}>{item.name}</Text>
						<Text style={styles.rowSub}>{item.symbol} • {item.grade}</Text>
					</TouchableOpacity>
				)}
				ListEmptyComponent={<Text style={styles.empty}>Type to search…</Text>}
			/>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#F8F9FA', padding: 16 },
	title: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
	input: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', paddingHorizontal: 12, height: 44, marginBottom: 12 },
	row: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#E0E0E0' },
	rowTitle: { fontSize: 16, fontWeight: '700' },
	rowSub: { fontSize: 12, color: '#666' },
	empty: { textAlign: 'center', color: '#999', marginTop: 16 },
});
