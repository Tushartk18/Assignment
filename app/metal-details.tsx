import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { PriceChart } from '../components/PriceChart';
import { MetalApiService, MetalDetails, HistoricalData } from '../services/metalApi';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../redux/store';
import { setGoldCarat, setSilverGrade } from '../redux/slices/preferencesSlice';
import { toggleWatch } from '../redux/slices/watchlistSlice';
import { upsertAlert } from '../redux/slices/alertsSlice';
import { convertCurrency, formatCurrency } from '../utils/currency';

export default function MetalDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [metal, setMetal] = useState<MetalDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'6d' | '15d' | '30d'>('6d');
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const currency = useSelector((s: RootState) => s.preferences.currency);
  const goldCarat = useSelector((s: RootState) => s.preferences.goldCarat);
  const silverGrade = useSelector((s: RootState) => s.preferences.silverGrade);
  const watchItems = useSelector((s: RootState) => s.watchlist.items);
  const dispatch = useDispatch();

  const periods = [
    { key: '6d' as const, label: '6 Days', days: 6 },
    { key: '15d' as const, label: '15 Days', days: 15 },
    { key: '30d' as const, label: '30 Days', days: 30 },
  ];

  const fetchMetalDetails = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const metalData = await MetalApiService.getMetalDetails(id);
      if (metalData) {
        setMetal(metalData);
        const data = await MetalApiService.getHistoricalData(id, 6);
        setHistoricalData(data);
      }
    } catch (error) {
      console.error('Error fetching metal details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePeriodChange = async (period: '6d' | '15d' | '30d') => {
    if (!id || period === selectedPeriod) return;
    setSelectedPeriod(period);
    const days = periods.find(p => p.key === period)?.days || 6;
    try {
      const data = await MetalApiService.getHistoricalData(id, days);
      setHistoricalData(data);
    } catch (error) {
      console.error('Error fetching historical data:', error);
    }
  };

  useEffect(() => {
    fetchMetalDetails();
  }, [id]);

  const format = (price: number) => formatCurrency(price, currency);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getVariantMultiplier = () => {
    if (!metal) return 1;
    if (metal.id === 'gold') {
      if (goldCarat === '24K') return 1.0;
      if (goldCarat === '22K') return 22 / 24;
      if (goldCarat === '18K') return 18 / 24;
    }
    if (metal.id === 'silver') {
      if (silverGrade === 'Pure') return 1.0;
      if (silverGrade === 'Sterling') return 0.925;
    }
    return 1.0;
  };

  const [convertedCurrent, setConvertedCurrent] = useState<number | null>(null);
  const [threshold, setThreshold] = useState('');

  useEffect(() => {
    (async () => {
      if (!metal) return;
      const base = await convertCurrency(metal.currentPrice, 'USD', currency);
      setConvertedCurrent((Math.round(base * 100) / 100) * getVariantMultiplier());
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, metal, goldCarat, silverGrade]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading metal details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!metal) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#666" />
          <Text style={styles.errorText}>Metal not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isWatched = !!watchItems[`${metal.id}-${metal.id === 'gold' ? goldCarat : metal.id === 'silver' ? silverGrade : 'base'}`];
  const toggleWatchlist = () => {
    const variant = metal.id === 'gold' ? goldCarat : metal.id === 'silver' ? silverGrade : 'Base';
    const idKey = `${metal.id}-${variant}`;
    dispatch(toggleWatch({ id: idKey, metalId: metal.id, label: `${metal.name} ${variant}` }));
  };

  const addAlert = () => {
    if (!threshold) return;
    const variant = metal.id === 'gold' ? goldCarat : metal.id === 'silver' ? silverGrade : 'Base';
    const idKey = `${metal.id}-${variant}-${currency}-${threshold}`;
    dispatch(upsertAlert({ id: idKey, metalId: metal.id, variant, currency, operator: 'lt', threshold: Number(threshold) }));
    setThreshold('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.metalName}>{metal.name}</Text>
          <Text style={styles.metalSymbol}>{metal.symbol}</Text>
        </View>
        <TouchableOpacity onPress={toggleWatchlist}>
          <Ionicons name={isWatched ? 'star' : 'star-outline'} size={24} color={isWatched ? '#FFC107' : '#999'} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.variantRow}>
          {metal.id === 'gold' && (
            <View style={styles.variantGroup}>
              {(['24K','22K','18K'] as const).map(c => (
                <TouchableOpacity key={c} style={[styles.variantBtn, goldCarat === c && styles.variantBtnActive]} onPress={() => dispatch(setGoldCarat(c))}>
                  <Text style={[styles.variantText, goldCarat === c && styles.variantTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          {metal.id === 'silver' && (
            <View style={styles.variantGroup}>
              {(['Pure','Sterling'] as const).map(g => (
                <TouchableOpacity key={g} style={[styles.variantBtn, silverGrade === g && styles.variantBtnActive]} onPress={() => dispatch(setSilverGrade(g))}>
                  <Text style={[styles.variantText, silverGrade === g && styles.variantTextActive]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.priceCard}>
          <Text style={styles.currentPrice}>{format(convertedCurrent ?? metal.currentPrice)}</Text>
          <Text style={styles.unit}>{currency}/oz</Text>
          
          <View style={styles.changeInfo}>
            <Ionicons 
              name={metal.change24h >= 0 ? 'caret-up' : 'caret-down'} 
              size={20} 
              color={metal.change24h >= 0 ? '#F44336' : '#4CAF50'} 
            />
            <Text style={[styles.changeText, { color: metal.change24h >= 0 ? '#F44336' : '#4CAF50' }]}>
              {metal.change24h >= 0 ? '+' : ''}{format(Math.abs(metal.change24h))} ({metal.changePercent24h >= 0 ? '+' : ''}{Math.abs(metal.changePercent24h).toFixed(2)}%)
            </Text>
          </View>
          
          <Text style={styles.lastUpdated}>
            Last updated: {formatTime(metal.lastUpdated)}
          </Text>
        </View>

        <View style={styles.alertRow}>
          <Ionicons name="notifications-outline" size={20} color="#007AFF" />
          <TextInput
            style={styles.alertInput}
            placeholder={`Alert when < ${currency}`}
            keyboardType="numeric"
            value={threshold}
            onChangeText={setThreshold}
          />
          <TouchableOpacity style={styles.alertBtn} onPress={addAlert}>
            <Text style={styles.alertBtnText}>Set Alert</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                selectedPeriod === period.key && styles.periodButtonActive
              ]}
              onPress={() => handlePeriodChange(period.key)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period.key && styles.periodButtonTextActive
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <PriceChart
          data={historicalData}
          currentPrice={convertedCurrent ?? metal.currentPrice}
          title={`${metal.name} Price History`}
          period={periods.find(p => p.key === selectedPeriod)?.label || '6 Days'}
        />

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Metal Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Symbol:</Text>
            <Text style={styles.infoValue}>{metal.symbol}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Base Grade:</Text>
            <Text style={styles.infoValue}>{metal.grade}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Unit:</Text>
            <Text style={styles.infoValue}>{currency}/oz</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  header: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  metalName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  metalSymbol: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  variantRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  variantGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  variantBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  variantBtnActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  variantText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  variantTextActive: {
    color: '#FFFFFF',
  },
  priceCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  currentPrice: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  unit: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  changeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  changeText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  alertInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 12,
    height: 40,
  },
  alertBtn: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  alertBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  periodSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  periodButtonTextActive: {
    color: '#FFFFFF',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
});
