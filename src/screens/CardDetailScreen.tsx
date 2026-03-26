import React, { useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Dimensions, Alert, Modal, FlatList } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { removeCard, updateCard, calculateAdjustedPrice } from '../utils/storage';
import { getImageSource } from '../utils/imageHelper';

const { width } = Dimensions.get('window');

const CONDITIONS = ['Mint', 'Near Mint', 'Excellent', 'Good', 'Lightly Played', 'Played', 'Poor'];
const LANGUAGES = ['Italiano', 'English', 'Français', 'Deutsch', 'Español', 'Japanese'];

export default function CardDetailScreen({ route, navigation }: any) {
  const [card, setCard] = useState(route.params?.card || {});
  const [modalType, setModalType] = useState<'condition' | 'language' | null>(null);

  const handleRemove = () => {
    Alert.alert(
      "Rimuovi Carta",
      "Sei sicuro di voler rimuovere questa carta dalla tua collezione?",
      [
        { text: "Annulla", style: "cancel" },
        { 
          text: "Rimuovi", 
          style: "destructive",
          onPress: async () => {
            await removeCard(card.id);
            navigation.goBack();
          }
        }
      ]
    );
  };

  const handleUpdateField = async (field: 'condition' | 'language' | 'quantity', value: any) => {
    try {
      let updates: any = {};
      if (field === 'quantity') {
        updates = { quantity: value };
      } else {
        const condition = field === 'condition' ? value : (card.condition || 'Near Mint');
        const language = field === 'language' ? value : (card.language || 'Italiano');
        const newPrice = calculateAdjustedPrice(card.basePrice || 0, condition, language);
        updates = { [field]: value, price: newPrice };
      }
      
      const updatedCard = { ...card, ...updates };
      await updateCard(card.id, updates);
      setCard(updatedCard);
      setModalType(null);
    } catch (e) {
      console.error(e);
    }
  };

  const itemTotal = (parseFloat(card.price?.replace(/[^0-9.-]+/g,"")) * (card.quantity || 1)).toFixed(2);

  return (
    <View className="flex-1 bg-surface">
      {/* Header */}
      <View className="absolute top-0 w-full z-50 bg-surface-bright/90 px-8 pt-12 pb-4 flex-row justify-between items-center">
        <View className="flex-row items-center gap-4">
          <TouchableOpacity onPress={() => navigation.goBack()} className="w-12 h-12 bg-surface-container-low rounded-full items-center justify-center">
            <MaterialIcons name="arrow-back" size={24} color="#811cd9" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-primary tracking-tighter">Dettagli</Text>
            <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{card.isProduct ? 'Prodotto Sigillato' : 'Carta Singola'}</Text>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1 pt-32 px-8 pb-32" showsVerticalScrollIndicator={false}>
        {/* Card/Product Image */}
        <View className="items-center mb-8 relative px-4">
          <View className="absolute inset-0 bg-primary-container/20 blur-3xl rounded-xl" />
          <View className="w-full aspect-[3/4] rounded-2xl overflow-hidden bg-white border border-surface-variant" style={{ shadowColor: '#2c2f30', shadowOpacity: 0.15, shadowRadius: 32, shadowOffset: { width: 0, height: 32 }, elevation: 20 }}>
            <Image source={getImageSource(card.image)} className="w-full h-full" resizeMode="contain" />
          </View>
        </View>

        {/* Price & Quantity Stats */}
        <View className="flex-row gap-4 mb-8">
          <View className="flex-[2] bg-surface-container-low rounded-2xl p-6 border border-surface-variant/30">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Valore Unitario</Text>
            <Text className="text-3xl font-black text-on-surface tracking-tight">{card.price}</Text>
          </View>
          <View className="flex-1 bg-primary/10 rounded-2xl p-4 border border-primary/20 items-center justify-center">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-primary mb-2">Totale x{card.quantity || 1}</Text>
            <Text className="text-xl font-black text-primary">€{itemTotal}</Text>
          </View>
        </View>

        {/* Quantity Selector Bar */}
        <View className="bg-white rounded-3xl p-4 mb-8 flex-row items-center justify-between border border-primary/20 shadow-sm">
          <Text className="ml-4 text-lg font-black text-on-surface">Posseduti</Text>
          <View className="flex-row items-center bg-surface-container rounded-2xl p-1">
            <TouchableOpacity 
              onPress={() => handleUpdateField('quantity', Math.max(1, (card.quantity || 1) - 1))}
              className="w-12 h-12 bg-white rounded-xl items-center justify-center shadow-sm"
            >
              <MaterialIcons name="remove" size={24} color="#811cd9" />
            </TouchableOpacity>
            <Text className="px-6 text-2xl font-black text-primary">{card.quantity || 1}</Text>
            <TouchableOpacity 
              onPress={() => handleUpdateField('quantity', (card.quantity || 1) + 1)}
              className="w-12 h-12 bg-primary rounded-xl items-center justify-center shadow-sm"
            >
              <MaterialIcons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Details Grid */}
        <View className="mb-8">
          <Text className="text-4xl font-black text-on-surface leading-tight mb-1">{card.name}</Text>
          <Text className="text-on-surface-variant font-bold text-lg mb-6">{card.set}</Text>
          
          <View className="flex-row flex-wrap justify-between gap-y-4">
            {!card.isProduct && (
              <>
                <TouchableOpacity 
                  onPress={() => setModalType('condition')}
                  className="w-[48%] p-5 bg-white rounded-2xl border border-surface-variant/50"
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Condizione</Text>
                    <MaterialIcons name="edit" size={12} color="#811cd9" />
                  </View>
                  <Text className="text-lg font-bold text-on-surface">{card.condition}</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => setModalType('language')}
                  className="w-[48%] p-5 bg-white rounded-2xl border border-surface-variant/50"
                >
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Lingua</Text>
                    <MaterialIcons name="edit" size={12} color="#811cd9" />
                  </View>
                  <Text className="text-lg font-bold text-on-surface">{card.language}</Text>
                </TouchableOpacity>
              </>
            )}
            
            <View className={`p-5 bg-surface-container-low rounded-2xl ${card.isProduct ? 'w-full' : 'w-[48%]'}`}>
              <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Rarità / Tipo</Text>
              <Text className="text-lg font-bold text-on-surface">{card.rarity}</Text>
            </View>
            
            {!card.isProduct && (
              <View className="w-[48%] p-5 bg-surface-container-low rounded-2xl">
                <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">ID Card</Text>
                <Text className="text-lg font-bold text-on-surface" numberOfLines={1}>{card.id.split('-')[0]}</Text>
              </View>
            )}
          </View>
        </View>
        
        <View className="h-24" />
      </ScrollView>

      {/* Footer */}
      <View className="absolute bottom-0 w-full px-8 pb-10 pt-6 bg-white/90 flex-row gap-4 border-t border-surface-variant">
        <TouchableOpacity onPress={handleRemove} className="flex-1 py-5 bg-error/10 rounded-full items-center justify-center flex-row gap-2 border border-error/20">
          <MaterialIcons name="delete-outline" size={24} color="#b41340" />
          <Text className="text-error font-bold text-lg">Rimuovi</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={!!modalType} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-[48px] p-8 max-h-[70%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-2xl font-black text-primary capitalize">{modalType === 'condition' ? 'Seleziona Condizione' : 'Seleziona Lingua'}</Text>
              <TouchableOpacity onPress={() => setModalType(null)}>
                <MaterialIcons name="close" size={28} color="#2c2f30" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={modalType === 'condition' ? CONDITIONS : LANGUAGES}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  onPress={() => handleUpdateField(modalType as any, item)}
                  className="py-5 border-b border-surface-variant flex-row justify-between items-center"
                >
                  <Text className={`text-lg ${(modalType === 'condition' ? card.condition : card.language) === item ? 'font-black text-primary' : 'font-bold text-on-surface-variant'}`}>
                    {item}
                  </Text>
                  {(modalType === 'condition' ? card.condition : card.language) === item && (
                    <MaterialIcons name="check-circle" size={24} color="#811cd9" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
