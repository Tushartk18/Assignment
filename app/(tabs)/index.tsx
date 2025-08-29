import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { MetalTile } from '../../components/MetalTile';
import { SkeletonTile } from '../../components/SkeletonTile';
import { MetalApiService, MetalPrice } from '../../services/metalApi';
import { CurrencyDropdown } from '../../components/CurrencyDropdown';
import { WatchlistSection } from '../../components/WatchlistSection';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import { convertCurrency } from '../../utils/currency';

export default function DashboardScreen() {
  const [metals, setMetals] = useState<MetalPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const currency = useSelector((s: RootState) => s.preferences.currency);

  const fetchMetals = async () => {
    try {
      const data = await MetalApiService.getAllMetals();
      setMetals(data);
    } catch (error) {
      console.error('Error fetching metals:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMetals();
    setRefreshing(false);
  };

  const handleMetalPress = (metal: MetalPrice) => {
    router.push({
      pathname: '/metal-details',
      params: { id: metal.id }
    });
  };

  useEffect(() => {
    fetchMetals();
  }, []);

  const [converted, setConverted] = useState<Record<string, number>>({});
  useEffect(() => {
    (async () => {
      if (!metals.length) return;
      const map: Record<string, number> = {};
      for (const m of metals) {
        const amount = await convertCurrency(m.currentPrice, 'USD', currency);
        map[m.id] = Math.round(amount * 100) / 100;
      }
      setConverted(map);
    })();
  }, [currency, metals]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Ionicons name="trending-up" size={28} color="#007AFF" />
          <Text style={styles.title}>Metals Tracker</Text>
        </View>
        <Text style={styles.subtitle}>Live Precious Metal Prices</Text>
        <View style={{ marginTop: 12 }}>
          <CurrencyDropdown />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <WatchlistSection />

        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <SkeletonTile key={i} />)
        ) : (
          metals.map((metal) => (
            <MetalTile
              key={metal.id}
              metal={{ ...metal, currentPrice: converted[metal.id] ?? metal.currentPrice, unit: `${currency}/oz` }}
              onPress={handleMetalPress}
            />
          ))
        )}
        
        {!loading && metals.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="alert-circle-outline" size={48} color="#666" />
            <Text style={styles.emptyStateText}>No metals data available</Text>
            <Text style={styles.emptyStateSubtext}>
              Pull down to refresh or check your connection
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F7FB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F7',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: '#0F172A',
    marginLeft: 8,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#64748B',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
