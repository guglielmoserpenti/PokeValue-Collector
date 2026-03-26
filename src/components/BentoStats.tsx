import React from 'react';
import { View, Text } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function BentoStats() {
  return (
    <View className="flex-col gap-6 px-8 pb-32">
      <View className="bg-surface-container-low rounded-xl p-6">
        <View className="mb-4">
          <Text className="text-lg font-bold text-on-surface">Collection Breakdown</Text>
          <Text className="text-on-surface-variant text-sm">Most valuable sets in your vault</Text>
        </View>
        
        <View className="flex-col gap-4">
          <View className="flex-row items-center gap-4">
            <View className="w-2 h-8 bg-primary rounded-full" />
            <View className="flex-1">
              <View className="flex-row justify-between mb-1">
                <Text className="text-xs font-bold uppercase tracking-wider text-on-surface">Base Set</Text>
                <Text className="text-xs font-bold uppercase tracking-wider text-on-surface">$450.00</Text>
              </View>
              <View className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                <View className="w-[36%] h-full bg-primary" />
              </View>
            </View>
          </View>
          
          <View className="flex-row items-center gap-4 mt-3">
            <View className="w-2 h-8 bg-tertiary rounded-full" />
            <View className="flex-1">
              <View className="flex-row justify-between mb-1">
                <Text className="text-xs font-bold uppercase tracking-wider text-on-surface">Evolving Skies</Text>
                <Text className="text-xs font-bold uppercase tracking-wider text-on-surface">$320.00</Text>
              </View>
              <View className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                <View className="w-[25%] h-full bg-tertiary" />
              </View>
            </View>
          </View>
        </View>
      </View>
      
      <View className="bg-surface-container-low rounded-xl p-6 flex-col gap-4">
        <Text className="text-lg font-bold text-on-surface">Market Trends</Text>
        <View className="bg-surface-container-lowest rounded-lg p-6 items-center justify-center mt-2">
          <MaterialIcons name="insights" size={40} color="#811cd9" style={{ opacity: 0.2 }} />
          <Text className="text-sm text-on-surface-variant mt-2 text-center px-4">
            Market prices for your specific collection are trending up 4.2% since yesterday.
          </Text>
        </View>
      </View>
    </View>
  );
}
