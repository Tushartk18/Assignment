import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';

export const SkeletonTile: React.FC = () => {
	const shimmer = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.loop(
			Animated.timing(shimmer, {
				toValue: 1,
				duration: 1200,
				easing: Easing.inOut(Easing.ease),
				useNativeDriver: true,
			})
		).start();
	}, [shimmer]);

	const opacity = shimmer.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 1, 0.6] });

	return (
		<Animated.View style={[styles.card, { opacity }] }>
			<View style={[styles.row, { marginBottom: 12 }]}>
				<View style={styles.pill} />
				<View style={styles.badge} />
			</View>
			<View style={{ height: 22, backgroundColor: '#EAEAEA', borderRadius: 6, marginBottom: 8 }} />
			<View style={{ height: 14, width: '40%', backgroundColor: '#EAEAEA', borderRadius: 6 }} />
		</Animated.View>
	);
};

const styles = StyleSheet.create({
	card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 },
	row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
	pill: { height: 16, width: 120, backgroundColor: '#EAEAEA', borderRadius: 8 },
	badge: { height: 20, width: 48, backgroundColor: '#EAEAEA', borderRadius: 10 },
});
