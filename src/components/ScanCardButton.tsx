import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function ScanCardButton() {
  const navigation = useNavigation<any>();

  return (
    <View className="items-center justify-center py-6 my-2">
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Aggiungi')}
        className="items-center justify-center"
      >
        <View 
          className="w-32 h-32 rounded-full bg-primary items-center justify-center" 
          style={{ shadowColor: '#811cd9', shadowRadius: 32, shadowOpacity: 0.3, shadowOffset: { width: 0, height: 16 }, elevation: 10 }}
        >
          <MaterialIcons name="add" size={48} color="#fbefff" />
        </View>
        <Text className="mt-6 font-bold uppercase tracking-widest text-primary">Aggiungi Nuova Carta</Text>
      </TouchableOpacity>
    </View>
  );
}
