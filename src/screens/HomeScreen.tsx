/// <reference types="nativewind/types" />
import React, { useState, useCallback } from 'react';
import { View, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import HomeHeader from '../components/HomeHeader';
import TotalCollectionValue from '../components/TotalCollectionValue';
import ScanCardButton from '../components/ScanCardButton';
import RecentAdditions from '../components/RecentAdditions';
import BentoStats from '../components/BentoStats';
import { getCollection, getTotalValue, Card } from '../utils/storage';

export default function HomeScreen() {
  const [collection, setCollection] = useState<Card[]>([]);
  const [totalValue, setTotalValue] = useState<string>('€0.00');

  useFocusEffect(
    React.useCallback(() => {
      const loadCollection = async () => {
        const cards = await getCollection();
        setCollection(cards);
        if (cards.length > 0) {
          setTotalValue(getTotalValue(cards));
        } else {
          setTotalValue('€0.00'); // Reset if collection is empty
        }
      };
      
      loadCollection();
    }, [])
  );

  return (
    <View className="flex-1 bg-surface">
      <HomeHeader />
      <ScrollView className="flex-1 px-8 pt-8" showsVerticalScrollIndicator={false}>
        <TotalCollectionValue total={totalValue === '€0.00' && collection.length === 0 ? undefined : totalValue} />
        <ScanCardButton />
        <RecentAdditions cards={collection} />
        <BentoStats />
        <View className="h-24" />
      </ScrollView>
    </View>
  );
}
