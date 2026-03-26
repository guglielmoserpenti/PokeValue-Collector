import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function HomeHeader() {
  return (
    <View className="flex-row justify-between items-center px-8 pt-12 pb-4 bg-surface-bright/80 z-50">
      <View className="flex-row items-center gap-3">
        <View className="w-10 h-10 rounded-full bg-primary-container items-center justify-center overflow-hidden">
          <Image 
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCUT9jISwpSMfBj95UUMv6Zmtm_KdjSEcNQUvXhwhqotj5QdDYLDJjC4S52RvAyZ8nLzcL5_yK9yuouVqc4wO_OWSMkI8zlqnxF_Es4INtRgmutmnLi4htC8nxrUlUAJliyur5QEiJlSQBX8NcM5-ZlxQ-I__nrElghPnEgV6W_1bUtkepbfabfDu1D-g1EtgNLJtFz-VXgTS-RvuWbBufRMPNCZEsbrZuYz8fBjgkJomiv7aAir-gb9nCY3Qi349prLdoVdeZA4pA' }} 
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
        <Text className="text-2xl font-extrabold text-primary tracking-tighter">PokeValue Collector</Text>
      </View>
      <TouchableOpacity className="w-10 h-10 rounded-full items-center justify-center">
        <MaterialIcons name="insights" size={24} color="#811cd9" />
      </TouchableOpacity>
    </View>
  );
}
