import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

export default function TotalCollectionValue({ total = '$0.00' }: { total?: string }) {
  return (
    <View className="mb-8">
      <View className="flex-row justify-between items-end mb-4">
        <View>
          <Text className="text-sm font-bold uppercase tracking-widest text-[#a8adb0] mb-1">Total Collection Value</Text>
          <Text className="text-5xl font-extrabold text-[#fbefff] tracking-tighter" style={styles.textShadow}>{total}</Text>
        </View>
        <View className="flex-row items-center bg-[#811cd9]/20 px-3 py-1.5 rounded-full border border-[#d296eb]/30">
          <Text className="text-[#d296eb] font-bold text-sm">↑ +4.2%</Text>
        </View>
      </View>

      <View className="h-20 w-full rounded-xl overflow-hidden relative">
        <View className="absolute inset-0 bg-[#811cd9]/10" />
        <Svg width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="none">
          <Defs>
            <SvgLinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#811cd9" stopOpacity="0.4" />
              <Stop offset="1" stopColor="#811cd9" stopOpacity="0" />
            </SvgLinearGradient>
          </Defs>
          <Path
            d="M 0 100 L 0 80 Q 50 40 100 60 T 200 30 T 300 10 L 300 100 Z"
            fill="url(#grad)"
          />
          <Path
            d="M 0 80 Q 50 40 100 60 T 200 30 T 300 10"
            fill="none"
            stroke="#d296eb"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  textShadow: {
    shadowColor: '#811cd9',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  }
});
