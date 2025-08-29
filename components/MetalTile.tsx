import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MetalPrice } from '../services/metalApi';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { formatCurrency } from '../utils/currency';

interface MetalTileProps {
  metal: MetalPrice;
  onPress: (metal: MetalPrice) => void;
  loading?: boolean;
}

function gradientForMetal(id: string): [string, string] {
  switch (id) {
    case 'gold':
      return ['#FFF6D2', '#FFE082'];
    case 'silver':
      return ['#F2F4F7', '#DDE3EA'];
    case 'platinum':
      return ['#ECEFF1', '#CFD8DC'];
    case 'palladium':
      return ['#E8EAF6', '#C5CAE9'];
    default:
      return ['#F5F7FA', '#E4E7EB'];
  }
}

function iconForMetal(id: string) {
  switch (id) {
    case 'gold':
      return <Ionicons name="logo-bitcoin" size={18} color="#D4AF37" />;
    case 'silver':
      return <Ionicons name="planet-outline" size={18} color="#7D868F" />;
    case 'platinum':
      return <Ionicons name="diamond-outline" size={18} color="#90A4AE" />;
    case 'palladium':
      return <Ionicons name="cube-outline" size={18} color="#7986CB" />;
    default:
      return <Ionicons name="albums-outline" size={18} color="#607D8B" />;
  }
}

export const MetalTile: React.FC<MetalTileProps> = ({ metal, onPress, loading = false }) => {
  const currency = useSelector((s: RootState) => s.preferences.currency);
  const scale = useRef(new Animated.Value(1)).current;

  const format = (price: number) => formatCurrency(price, currency);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? '#F44336' : '#4CAF50';
  };

  const getChangeIcon = (change: number) => {
    return change >= 0 ? 'caret-up' : 'caret-down';
  };

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
  };

  if (loading) {
    return (
      <View style={styles.tile}> 
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  const [start, end] = gradientForMetal(metal.id);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity onPress={() => onPress(metal)} onPressIn={onPressIn} onPressOut={onPressOut} activeOpacity={0.9}>
        <LinearGradient colors={[start, end]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
          <View style={styles.header}>
            <View style={styles.metalInfo}>
              <View style={styles.iconRow}>
                {iconForMetal(metal.id)}
                <Text style={styles.metalName}>{metal.name}</Text>
              </View>
              <Text style={styles.metalSymbol}>{metal.symbol}</Text>
            </View>
            <View style={styles.gradeContainer}>
              <Text style={styles.grade}>{metal.grade}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.price}>{format(metal.currentPrice)}</Text>
            <Text style={styles.unit}>{currency}/oz</Text>
          </View>

          <View style={styles.changeSection}>
            <View style={styles.changeInfo}>
              <Ionicons 
                name={getChangeIcon(metal.change24h)} 
                size={16} 
                color={getChangeColor(metal.change24h)} 
              />
              <Text style={[styles.changeText, { color: getChangeColor(metal.change24h) }]}>
                {metal.change24h >= 0 ? '+' : ''}{format(Math.abs(metal.change24h))} ({metal.changePercent24h >= 0 ? '+' : ''}{Math.abs(metal.changePercent24h).toFixed(2)}%)
              </Text>
            </View>
            <Text style={styles.lastUpdated}>
              Updated: {formatTime(metal.lastUpdated)}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  tile: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: { marginTop: 8, fontSize: 14, color: '#334155' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  metalInfo: { flex: 1 },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metalName: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  metalSymbol: { fontSize: 12, color: '#475569', marginTop: 2 },
  gradeContainer: { backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  grade: { fontSize: 12, fontWeight: '800', color: '#1F2937' },
  priceSection: { marginBottom: 12 },
  price: { fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: 0.2 },
  unit: { fontSize: 12, color: '#475569', marginTop: 2 },
  changeSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  changeInfo: { flexDirection: 'row', alignItems: 'center' },
  changeText: { fontSize: 13, fontWeight: '800', marginLeft: 6 },
  lastUpdated: { fontSize: 11, color: '#64748B' },
});
