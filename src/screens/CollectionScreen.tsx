import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  ActivityIndicator, TextInput, Alert, RefreshControl,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getCollection, updateCard, getTotalValue, Card } from '../utils/storage';
import { fetchCardMarketData } from '../utils/cardmarket';
import { getImageSource } from '../utils/imageHelper';

type SortKey = 'dateAdded' | 'price' | 'name';

export default function CollectionScreen() {
  const navigation = useNavigation<any>();
  const [collection, setCollection]   = useState<Card[]>([]);
  const [filtered, setFiltered]       = useState<Card[]>([]);
  const [query, setQuery]             = useState('');
  const [sortKey, setSortKey]         = useState<SortKey>('dateAdded');
  const [isLoading, setIsLoading]     = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshProgress, setRefreshProgress] = useState<{ done: number; total: number } | null>(null);

  // Reload collection every time this tab is focused
  useFocusEffect(useCallback(() => {
    loadCollection();
  }, []));

  const loadCollection = async () => {
    setIsLoading(true);
    try {
      const data = await getCollection();
      setCollection(data);
      applyFilters(data, query, sortKey);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = (data: Card[], q: string, sort: SortKey) => {
    let result = [...data];
    if (q.trim()) {
      const lq = q.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(lq) || c.set.toLowerCase().includes(lq),
      );
    }
    result.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'price') {
        const pa = parseFloat(a.price.replace(/[^0-9.-]/g, ''));
        const pb = parseFloat(b.price.replace(/[^0-9.-]/g, ''));
        return pb - pa;
      }
      return b.dateAdded - a.dateAdded;
    });
    setFiltered(result);
  };

  const handleSearch = (q: string) => {
    setQuery(q);
    applyFilters(collection, q, sortKey);
  };

  const handleSort = (key: SortKey) => {
    setSortKey(key);
    applyFilters(collection, query, key);
  };

  // ---- Refresh prices from CardMarket ----
  const refreshableCount = collection.filter(c => c.cmUrl).length;

  const handleRefreshPrices = async () => {
    const toRefresh = collection.filter(c => c.cmUrl);
    if (toRefresh.length === 0) {
      Alert.alert('Nessun prezzo da aggiornare', 'Solo gli elementi aggiunti tramite link CardMarket possono essere aggiornati automaticamente.');
      return;
    }

    Alert.alert(
      'Aggiorna Prezzi',
      `Verranno aggiornati i prezzi di ${toRefresh.length} elemento${toRefresh.length > 1 ? 'i' : ''} tramite CardMarket. Continua?`,
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Aggiorna',
          onPress: async () => {
            setIsRefreshing(true);
            setRefreshProgress({ done: 0, total: toRefresh.length });
            let updated = 0;
            let failed  = 0;

            for (let i = 0; i < toRefresh.length; i++) {
              const card = toRefresh[i];
              try {
                const data = await fetchCardMarketData(card.cmUrl!);
                if (data.price !== null) {
                  const newPrice = `€${data.price.toFixed(2)}`;
                  await updateCard(card.id, { price: newPrice, basePrice: data.price });
                  updated++;
                }
              } catch {
                failed++;
              }
              setRefreshProgress({ done: i + 1, total: toRefresh.length });
            }

            await loadCollection();
            setIsRefreshing(false);
            setRefreshProgress(null);

            Alert.alert(
              'Aggiornamento completato',
              `✓ ${updated} prezzi aggiornati${failed > 0 ? `\n✗ ${failed} non aggiornati (errore rete)` : ''}`,
            );
          },
        },
      ],
    );
  };

  const totalValue = getTotalValue(filtered);
  const sortOptions: { key: SortKey; label: string; icon: string }[] = [
    { key: 'dateAdded', label: 'Data', icon: 'schedule' },
    { key: 'price', label: 'Valore', icon: 'trending-up' },
    { key: 'name', label: 'Nome', icon: 'sort-by-alpha' },
  ];

  return (
    <View className="flex-1 bg-surface-bright">

      {/* ---- Header ---- */}
      <View className="px-8 pt-16 pb-4 bg-white border-b border-surface-variant">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-3xl font-black text-primary tracking-tighter">Collezione</Text>
          <TouchableOpacity
            onPress={handleRefreshPrices}
            disabled={isRefreshing || refreshableCount === 0}
            className={`flex-row items-center gap-1.5 px-4 py-2.5 rounded-full ${refreshableCount > 0 ? 'bg-primary' : 'bg-surface-container'}`}
            style={{ opacity: isRefreshing ? 0.6 : 1 }}
          >
            {isRefreshing
              ? <ActivityIndicator color="#fff" size="small" />
              : <MaterialIcons name="sync" size={18} color={refreshableCount > 0 ? '#fff' : '#abadae'} />}
            <Text className={`font-black text-sm ${refreshableCount > 0 ? 'text-white' : 'text-on-surface-variant'}`}>
              {isRefreshing && refreshProgress
                ? `${refreshProgress.done}/${refreshProgress.total}`
                : 'Aggiorna prezzi'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Value summary */}
        <View className="flex-row items-baseline gap-2 mb-4">
          <Text className="text-2xl font-black text-on-surface">{totalValue}</Text>
          <Text className="text-on-surface-variant font-bold text-sm">
            · {filtered.length} elemento{filtered.length !== 1 ? 'i' : ''}
            {refreshableCount > 0 ? ` · ${refreshableCount} aggiornabili` : ''}
          </Text>
        </View>

        {/* Search */}
        <View className="flex-row items-center bg-surface-container rounded-full px-4 py-2.5 mb-3 border border-surface-variant/30">
          <MaterialIcons name="search" size={20} color="#811cd9" />
          <TextInput
            placeholder="Cerca nella collezione..."
            placeholderTextColor="#abadae"
            className="flex-1 ml-2 text-on-surface font-semibold text-sm"
            value={query}
            onChangeText={handleSearch}
          />
          {query ? (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <MaterialIcons name="close" size={18} color="#abadae" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Sort tabs */}
        <View className="flex-row gap-2">
          {sortOptions.map(opt => (
            <TouchableOpacity
              key={opt.key}
              onPress={() => handleSort(opt.key)}
              className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${sortKey === opt.key ? 'bg-primary/10' : ''}`}
            >
              <MaterialIcons name={opt.icon as any} size={14} color={sortKey === opt.key ? '#811cd9' : '#abadae'} />
              <Text className={`text-xs font-black ${sortKey === opt.key ? 'text-primary' : 'text-on-surface-variant'}`}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ---- List ---- */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#811cd9" size="large" />
        </View>
      ) : filtered.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <MaterialIcons name="style" size={64} color="#abadae" style={{ opacity: 0.4 }} />
          <Text className="text-on-surface-variant font-black text-lg mt-4 text-center">
            {collection.length === 0 ? 'La collezione è vuota' : 'Nessun risultato'}
          </Text>
          <Text className="text-on-surface-variant text-sm text-center mt-2">
            {collection.length === 0 ? 'Aggiungi la prima carta o prodotto dalla tab +' : 'Prova con un altro termine di ricerca'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
          columnWrapperStyle={{ gap: 12 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={<RefreshControl refreshing={false} onRefresh={loadCollection} tintColor="#811cd9" />}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => {
                const parent = navigation.getParent();
                (parent ?? navigation).navigate('CardDetail', { card: item });
              }}
              className="flex-1 bg-white rounded-2xl overflow-hidden border border-surface-variant/30"
              style={{ elevation: 2, shadowColor: '#2c2f30', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}
            >
              {/* Card image */}
              <View className="w-full aspect-[3/4] bg-surface-container">
                <Image
                  source={getImageSource(item.image)}
                  className="w-full h-full"
                  resizeMode="contain"
                />
              </View>

              {/* Card info */}
              <View className="p-3">
                <Text className="text-on-surface font-black text-sm leading-tight" numberOfLines={2}>{item.name}</Text>
                <Text className="text-on-surface-variant text-xs font-bold mt-0.5 uppercase tracking-wider" numberOfLines={1}>{item.set}</Text>
                <View className="flex-row items-center justify-between mt-2">
                  <Text className="text-primary font-black text-base">{item.price}</Text>
                  <View className="flex-row items-center gap-1">
                    {item.cmUrl && (
                      <View className="w-2 h-2 rounded-full bg-tertiary" />
                    )}
                    {item.quantity > 1 && (
                      <View className="bg-primary/10 rounded-full px-2 py-0.5">
                        <Text className="text-primary text-xs font-black">×{item.quantity}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
