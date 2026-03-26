import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { getImageSource } from '../utils/imageHelper';

export default function RecentAdditions({ cards = [] }: { cards?: any[] }) {
  const navigation = useNavigation<any>();

  // If we have no cards yet from AsyncStorage, we can show placeholders or empty state.
  // We'll map the incoming cards, or fallback to the dummy ones if the list is completely empty for demo purpose
  const displayCards = cards.length > 0 ? cards : [
    {
      id: 'dummy-1',
      name: 'Charizard ex',
      set: 'Obsidian Flames',
      price: '$428.50',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCVui5LU16atQTgvJUtuXgnK7ROPQsWnU1budbGkntQos5Kh8TNhCELShtFARfCffP9U4UFU8s90hTnmFqhxIWFAlbi5MAdPrHxo3UNxZeHI5vIkO4Ko5441UePdiP7U0Qcecci_oP8JvTgp9LqVJel398T1dVnG6i4ayQybTrTlNJ1zdUcVgp5K12M3UjRLv58Gg8mL5tvaJZdKRMBhHu-ceXeZeGkWV4Az420Dv716zmtS80JEHeBVSzp8EP7LdqDlnDjc4T9xjE'
    },
    {
      id: 'dummy-2',
      name: 'Umbreon VMAX',
      set: 'Evolving Skies',
      price: '$512.99',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDV3n5g-q9x69o1Iom6O4_R98tYk0w6kYtQk6Oa17S2O8Qo_o49v2t5vS6_Y1d4tZ3s7j4_60a6p4I8pB1-6vV7h68E2-vG5H35Jg04aZ2a0t_2q17G4C03aE8c65Y1jM8fJ3sF4zK12uN66B4-2PzXp0HkT5P_WbQk92ePZbXgI74E2Q2_nF0I2uQ39C2d4kM4uF6F7V5_cT5ZJd3bHh3v4hPj5Y9TfN70B-5eT67M12U4qG3gY01G7_Z18nJ4A9V5E4hW3Xf1'
    }
  ];

  return (
    <View className="mb-8">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-xl font-bold text-on-surface">Recent Additions</Text>
        <TouchableOpacity>
          <Text className="text-sm font-bold text-primary">View All</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible pr-8">
        {displayCards.map((card) => (
          <TouchableOpacity 
            key={card.id} 
            activeOpacity={0.9}
            className="w-40 mr-4"
            onPress={() => navigation.navigate('CardDetail', { card })}
          >
            <View className="bg-surface-container-low rounded-2xl p-3 shadow-lg border border-outline-variant/10">
              <View className="relative">
                <Image 
                  source={getImageSource(card.image)} 
                  className="w-full aspect-[3/4] rounded-lg mb-3 bg-surface-container-lowest"
                  resizeMode="contain"
                />
                {(card.quantity > 1) && (
                  <View className="absolute top-2 right-2 bg-primary px-2 py-1 rounded-md shadow-sm">
                    <Text className="text-white text-[10px] font-black">x{card.quantity}</Text>
                  </View>
                )}
                {card.isProduct && (
                  <View className="absolute bottom-4 left-2 bg-tertiary/90 px-2 py-0.5 rounded-md">
                    <Text className="text-white text-[8px] font-bold uppercase">Prodotto</Text>
                  </View>
                )}
              </View>
              <Text className="text-on-surface font-extrabold text-[14px] mb-0.5 tracking-tight" numberOfLines={1}>
                {card.name}
              </Text>
              <Text className="text-on-surface-variant text-[9px] uppercase font-bold tracking-wider mb-2" numberOfLines={1}>
                {card.set}
              </Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-tertiary font-black text-sm">{card.price}</Text>
                <MaterialIcons name={card.isProduct ? "inventory" : "trending-up"} size={14} color="#811cd9" />
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}
