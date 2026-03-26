import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  Image, ActivityIndicator, ScrollView, Alert, Modal
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { saveCard, calculateAdjustedPrice } from '../utils/storage';
import { fetchCardMarketData } from '../utils/cardmarket';
import { getImageSource } from '../utils/imageHelper';

const LANGUAGES = ['Italiano', 'English', 'Japanese', 'Français', 'Deutsch', 'Español'];

export default function ScannerScreen() {
  const navigation = useNavigation<any>();
  // 'search' tab hidden for now — API has incomplete price data.
  // Change back to 'search' when a better API is available.
  const [activeTab, setActiveTab] = useState<'search' | 'manual'>('manual');

  // --- Search State ---
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // --- Manual State ---
  const [manualName, setManualName] = useState('');
  const [manualType, setManualType] = useState<'Card' | 'Product'>('Product');
  const [manualPrice, setManualPrice] = useState('');
  const [manualQuantity, setManualQuantity] = useState('1');
  const [manualLanguage, setManualLanguage] = useState('Italiano');
  const [manualImage, setManualImage] = useState<string | null>(null);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [cmUrl, setCmUrl] = useState('');
  const [isFetchingCM, setIsFetchingCM] = useState(false);
  const [cmFetchStatus, setCmFetchStatus] = useState<'idle' | 'ok' | 'err'>('idle');

  // --- Price-missing modal (API search with no TCGDex price) ---
  const [pendingCard, setPendingCard] = useState<any>(null);
  const [pendingCmUrl, setPendingCmUrl] = useState('');
  const [isFetchingPendingCM, setIsFetchingPendingCM] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);

  // ----------------------------------------------------------------
  // SEARCH FLOW
  // ----------------------------------------------------------------
  const searchCards = async (text: string) => {
    setQuery(text);
    if (text.length < 3) { setResults([]); return; }
    setIsLoading(true);
    try {
      const res = await fetch(`https://api.tcgdex.net/v2/en/cards?name=${encodeURIComponent(text)}`);
      const data = await res.json();
      setResults(Array.isArray(data) ? data.slice(0, 20) : []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCard = async (cardShort: any) => {
    setIsSaving(true);
    try {
      const res = await fetch(`https://api.tcgdex.net/v2/en/cards/${cardShort.id}`);
      const full = await res.json();
      const rawLow = full.pricing?.cardmarket?.low || 0;
      const card = {
        id: full.id + '-' + Date.now(),
        name: full.name,
        set: full.set.name,
        rarity: full.rarity || 'Common',
        basePrice: rawLow,
        price: calculateAdjustedPrice(rawLow, 'Near Mint', 'Italiano'),
        image: `${full.image}/high.png`,
        condition: 'Near Mint',
        language: 'Italiano',
        quantity: 1,
        isProduct: false,
      };

      if (rawLow === 0) {
        // Price missing from TCGDex — ask user for CardMarket link
        setPendingCard(card);
        setPendingCmUrl('');
        setShowPriceModal(true);
      } else {
        await saveCard(card);
        setQuery('');
        setResults([]);
        setShowSuccess(true);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Errore', 'Impossibile aggiungere la carta. Riprova.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmPriceFromCM = async () => {
    if (!pendingCard) return;
    if (!pendingCmUrl.trim()) { handleSkipPrice(); return; }
    setIsFetchingPendingCM(true);
    try {
      const data = await fetchCardMarketData(pendingCmUrl.trim());
      const updatedCard = {
        ...pendingCard,
        basePrice: data.price ?? 0,
        price: data.price ? `€${data.price.toFixed(2)}` : '€0.00',
        cmUrl: pendingCmUrl.trim(),
      };
      await saveCard(updatedCard);
      setShowPriceModal(false);
      setQuery('');
      setResults([]);
      setShowSuccess(true);
    } catch (e) {
      Alert.alert('Errore', 'Impossibile leggere il prezzo da CardMarket. La carta verrà salvata con €0.00.');
      await saveCard(pendingCard);
      setShowPriceModal(false);
      setQuery('');
      setResults([]);
      setShowSuccess(true);
    } finally {
      setIsFetchingPendingCM(false);
    }
  };

  const handleSkipPrice = async () => {
    if (!pendingCard) return;
    await saveCard(pendingCard);
    setShowPriceModal(false);
    setQuery('');
    setResults([]);
    setShowSuccess(true);
  };

  // ----------------------------------------------------------------
  // MANUAL FLOW
  // ----------------------------------------------------------------
  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });
    if (!res.canceled) setManualImage(res.assets[0].uri);
  };

  const handleFetchCardMarket = async () => {
    if (!cmUrl.trim()) {
      Alert.alert('Errore', 'Incolla prima un link di cardmarket.com');
      return;
    }
    setIsFetchingCM(true);
    setCmFetchStatus('idle');
    try {
      const data = await fetchCardMarketData(cmUrl.trim());
      // Auto-fill all three: image, price, name
      if (data.image) {
        setManualImageUrl(data.image);   // sets the URL field (shown in preview)
        setManualImage(null);            // clear any gallery pick
      }
      if (data.price !== null) setManualPrice(data.price.toFixed(2));
      if (data.name && !manualName.trim()) setManualName(data.name);
      setCmFetchStatus('ok');
    } catch (e: any) {
      console.error(e);
      setCmFetchStatus('err');
      Alert.alert('Errore', e?.message ?? 'Impossibile leggere i dati da CardMarket.');
    } finally {
      setIsFetchingCM(false);
    }
  };

  const resetManualForm = () => {
    setManualName('');
    setManualPrice('');
    setManualQuantity('1');
    setManualLanguage('Italiano');
    setManualImage(null);
    setManualImageUrl('');
    setCmUrl('');
    setCmFetchStatus('idle');
  };

  const handleSaveManual = async () => {
    if (!manualName.trim()) {
      Alert.alert('Errore', 'Inserisci il nome del prodotto.');
      return;
    }
    if (!manualPrice.trim()) {
      Alert.alert('Errore', 'Inserisci il prezzo.');
      return;
    }
    const priceNum = parseFloat(manualPrice.replace(',', '.'));
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Errore', 'Prezzo non valido.');
      return;
    }

    setIsSaving(true);
    try {
      const item = {
        id: 'manual-' + Date.now(),
        name: manualName.trim(),
        set: manualType === 'Product' ? 'Sealed Product' : 'Manual Entry',
        rarity: manualType === 'Product' ? 'Special' : 'Common',
        basePrice: priceNum,
        price: `€${priceNum.toFixed(2)}`,
        image: manualImageUrl.trim() || manualImage || 'https://images.tcgdex.net/univ/boosters/en/swsh12/logo.png',
        condition: 'Mint',
        language: manualLanguage,
        quantity: Math.max(1, parseInt(manualQuantity) || 1),
        isProduct: manualType === 'Product',
        cmUrl: cmUrl.trim() || undefined,   // persist for price refresh
      };

      await saveCard(item);
      resetManualForm();
      setShowSuccess(true);
    } catch (e) {
      console.error(e);
      Alert.alert('Errore', 'Salvataggio fallito. Riprova.');
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------------
  return (
    <View className="flex-1 bg-surface-bright">

      {/* ---- Header & Tabs ---- */}
      <View className="px-8 pt-16 pb-4 bg-white border-b border-surface-variant">
        <Text className="text-3xl font-black text-primary tracking-tighter mb-4">Aggiungi</Text>
        {/* Tab selector hidden — API search disabled until a better API is found
        <View className="flex-row bg-surface-container rounded-2xl p-1.5">
          <TouchableOpacity
            onPress={() => setActiveTab('search')}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === 'search' ? 'bg-primary' : ''}`}
          >
            <Text className={`font-bold ${activeTab === 'search' ? 'text-white' : 'text-on-surface-variant'}`}>
              Ricerca API
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('manual')}
            className={`flex-1 py-3 rounded-xl items-center ${activeTab === 'manual' ? 'bg-primary' : ''}`}
          >
            <Text className={`font-bold ${activeTab === 'manual' ? 'text-white' : 'text-on-surface-variant'}`}>
              Manuale
            </Text>
          </TouchableOpacity>
        </View>
        */}
      </View>

      {/* ---- SEARCH TAB ---- */}
      {activeTab === 'search' ? (
        <View className="flex-1">
          <View className="px-8 pt-4 pb-2">
            <View className="flex-row items-center bg-white rounded-full px-5 py-3 border border-surface-variant shadow-sm">
              <MaterialIcons name="search" size={24} color="#811cd9" />
              <TextInput
                placeholder="Cerca carta... (min 3 caratteri)"
                placeholderTextColor="#595c5d"
                className="flex-1 ml-3 text-on-surface font-semibold text-base"
                value={query}
                onChangeText={searchCards}
              />
              {isLoading && <ActivityIndicator color="#811cd9" />}
            </View>
          </View>
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSelectCard(item)}
                className="flex-row items-center bg-white p-4 rounded-2xl mb-3 border border-surface-variant/50"
                style={{ elevation: 2, shadowColor: '#2c2f30', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } }}
              >
                <View className="w-14 h-14 rounded-lg overflow-hidden bg-surface-container">
                  <Image source={{ uri: `${item.image}/low.png` }} className="w-full h-full" resizeMode="cover" />
                </View>
                <View className="flex-1 ml-4">
                  <Text className="text-on-surface font-extrabold text-base">{item.name}</Text>
                  <Text className="text-on-surface-variant text-xs font-bold uppercase tracking-widest mt-0.5">{item.id}</Text>
                </View>
                <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                  <MaterialIcons name="add" size={22} color="#811cd9" />
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={() =>
              !isLoading && query.length > 2 ? (
                <View className="items-center justify-center pt-16">
                  <MaterialIcons name="sentiment-very-dissatisfied" size={56} color="#abadae" />
                  <Text className="text-on-surface-variant mt-3 font-bold">Nessun risultato trovato</Text>
                </View>
              ) : null
            }
          />
        </View>
      ) : (
        /* ---- MANUAL TAB ---- */
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          <View className="bg-white p-6 rounded-[32px] border border-surface-variant/30"
            style={{ elevation: 2, shadowColor: '#2c2f30', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } }}>

            <Text className="text-2xl font-black text-primary mb-6">Nuovo Elemento</Text>

            {/* CardMarket Auto-fill */}
            <View className="mb-6 bg-primary/5 rounded-2xl p-4 border border-primary/15">
              <View className="flex-row items-center gap-2 mb-3">
                <MaterialIcons name="link" size={18} color="#811cd9" />
                <Text className="text-xs font-black text-primary uppercase tracking-widest">Auto-fill da CardMarket</Text>
              </View>
              <View className="flex-row gap-2">
                <TextInput
                  placeholder="https://www.cardmarket.com/..."
                  placeholderTextColor="#abadae"
                  className="flex-1 bg-white rounded-xl px-4 py-3 text-sm font-bold text-on-surface border border-primary/20"
                  value={cmUrl}
                  onChangeText={(t) => { setCmUrl(t); setCmFetchStatus('idle'); }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                <TouchableOpacity
                  onPress={handleFetchCardMarket}
                  disabled={isFetchingCM}
                  className="bg-primary rounded-xl px-4 items-center justify-center"
                  style={{ opacity: isFetchingCM ? 0.6 : 1 }}
                >
                  {isFetchingCM
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <MaterialIcons name="download" size={22} color="#fff" />}
                </TouchableOpacity>
              </View>
              {cmFetchStatus === 'ok' && (
                <View className="flex-row items-center gap-1 mt-2">
                  <MaterialIcons name="check-circle" size={14} color="#1c6185" />
                  <Text className="text-tertiary text-xs font-bold">Dati importati con successo</Text>
                </View>
              )}
              {cmFetchStatus === 'err' && (
                <View className="flex-row items-center gap-1 mt-2">
                  <MaterialIcons name="error-outline" size={14} color="#b41340" />
                  <Text className="text-error text-xs font-bold">Importazione fallita — compila manualmente</Text>
                </View>
              )}
              <Text className="text-on-surface-variant text-[10px] mt-2 leading-4">
                Incolla il link di una pagina prodotto o carta su cardmarket.com — prezzo minimo e foto vengono estratti automaticamente.
              </Text>
            </View>

            {/* Tipo */}
            <View className="mb-5">
              <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Categoria</Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setManualType('Product')}
                  className={`flex-1 py-4 rounded-2xl border items-center ${manualType === 'Product' ? 'bg-primary/10 border-primary' : 'bg-surface-container border-transparent'}`}
                >
                  <MaterialIcons name="inventory-2" size={20} color={manualType === 'Product' ? '#811cd9' : '#595c5d'} />
                  <Text className={`text-sm font-bold mt-1 ${manualType === 'Product' ? 'text-primary' : 'text-on-surface-variant'}`}>
                    Prodotto
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setManualType('Card')}
                  className={`flex-1 py-4 rounded-2xl border items-center ${manualType === 'Card' ? 'bg-primary/10 border-primary' : 'bg-surface-container border-transparent'}`}
                >
                  <MaterialIcons name="style" size={20} color={manualType === 'Card' ? '#811cd9' : '#595c5d'} />
                  <Text className={`text-sm font-bold mt-1 ${manualType === 'Card' ? 'text-primary' : 'text-on-surface-variant'}`}>
                    Carta
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Nome */}
            <View className="mb-5">
              <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Nome *</Text>
              <TextInput
                placeholder={manualType === 'Product' ? 'es. ETB Obsidian Flames' : 'es. Charizard ex 125/197'}
                placeholderTextColor="#abadae"
                className="bg-surface-container rounded-2xl px-5 py-4 text-base font-bold text-on-surface border border-surface-variant/30"
                value={manualName}
                onChangeText={setManualName}
                returnKeyType="next"
              />
            </View>

            {/* Prezzo + Quantità */}
            <View className="flex-row gap-3 mb-5">
              <View className="flex-[2]">
                <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Prezzo (€) *</Text>
                <TextInput
                  placeholder="0.00"
                  placeholderTextColor="#abadae"
                  keyboardType="decimal-pad"
                  className="bg-surface-container rounded-2xl px-5 py-4 text-base font-bold text-on-surface border border-surface-variant/30"
                  value={manualPrice}
                  onChangeText={setManualPrice}
                  returnKeyType="next"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Qtà</Text>
                <TextInput
                  placeholder="1"
                  placeholderTextColor="#abadae"
                  keyboardType="number-pad"
                  className="bg-surface-container rounded-2xl px-4 py-4 text-base font-bold text-on-surface border border-surface-variant/30 text-center"
                  value={manualQuantity}
                  onChangeText={setManualQuantity}
                />
              </View>
            </View>

            {/* Lingua */}
            <View className="mb-5">
              <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Lingua</Text>
              <TouchableOpacity
                onPress={() => setShowLangPicker(true)}
                className="flex-row items-center justify-between bg-surface-container rounded-2xl px-5 py-4 border border-surface-variant/30"
              >
                <Text className="text-base font-bold text-on-surface">{manualLanguage}</Text>
                <MaterialIcons name="expand-more" size={24} color="#811cd9" />
              </TouchableOpacity>
            </View>

            {/* Foto opzionale */}
            <View className="mb-7">
              <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-2 ml-1">Foto (opzionale)</Text>

              {/* Preview */}
              {(manualImageUrl.trim() || manualImage) ? (
                <View className="w-full aspect-video rounded-2xl overflow-hidden bg-surface-container mb-3">
                  <Image
                    source={getImageSource(manualImageUrl.trim() || manualImage)}
                    className="w-full h-full"
                    resizeMode="contain"
                  />
                </View>
              ) : null}

              {/* Option A: URL diretto */}
              <View className="flex-row items-center gap-2 mb-3">
                <TextInput
                  placeholder="Incolla URL immagine (es. da CardMarket)..."
                  placeholderTextColor="#abadae"
                  className="flex-1 bg-surface-container rounded-xl px-4 py-3 text-sm font-bold text-on-surface border border-surface-variant/30"
                  value={manualImageUrl}
                  onChangeText={(t) => { setManualImageUrl(t); if (t) setManualImage(null); }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                />
                {manualImageUrl.trim() ? (
                  <TouchableOpacity onPress={() => setManualImageUrl('')} className="p-2">
                    <MaterialIcons name="close" size={20} color="#b41340" />
                  </TouchableOpacity>
                ) : null}
              </View>

              {/* Option B: dalla Galleria */}
              <TouchableOpacity
                onPress={pickImage}
                className="flex-row items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-primary/30 bg-primary/5"
              >
                <MaterialIcons name="add-a-photo" size={20} color="#811cd9" />
                <Text className="text-primary font-bold text-sm">
                  {manualImage ? 'Cambia foto dalla galleria' : 'Scegli dalla galleria'}
                </Text>
              </TouchableOpacity>
              {manualImage && !manualImageUrl.trim() && (
                <TouchableOpacity onPress={() => setManualImage(null)} className="mt-2 items-center">
                  <Text className="text-error text-sm font-bold">Rimuovi foto</Text>
                </TouchableOpacity>
              )}
            </View>


            {/* Salva */}
            <TouchableOpacity
              onPress={handleSaveManual}
              disabled={isSaving}
              className="w-full py-5 bg-primary rounded-full items-center justify-center"
              style={{ opacity: isSaving ? 0.7 : 1, elevation: 4, shadowColor: '#811cd9', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-black text-lg">Salva in Collezione</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* ---- Price Missing Modal (TCGDex card found but no price) ---- */}
      <Modal visible={showPriceModal} transparent animationType="fade" onRequestClose={handleSkipPrice}>
        <View className="flex-1 bg-black/50 items-center justify-center px-6">
          <View className="bg-white rounded-[32px] p-7 w-full"
            style={{ elevation: 24, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 32, shadowOffset: { width: 0, height: 16 } }}>

            <View className="w-14 h-14 rounded-full bg-primary/10 items-center justify-center mb-4">
              <MaterialIcons name="sell" size={28} color="#811cd9" />
            </View>

            <Text className="text-xl font-black text-primary mb-1">Prezzo non disponibile</Text>
            <Text className="text-on-surface-variant font-bold text-sm mb-1">
              <Text className="text-on-surface font-black">{pendingCard?.name}</Text>
            </Text>
            <Text className="text-on-surface-variant text-sm mb-5">
              TCGDex non ha il prezzo per questa carta. Incolla il link CardMarket per ottenerlo, oppure salta e modifica il prezzo dopo.
            </Text>

            <View className="flex-row items-center gap-2 mb-4">
              <TextInput
                placeholder="https://www.cardmarket.com/..."
                placeholderTextColor="#abadae"
                className="flex-1 bg-surface-container rounded-2xl px-4 py-3 text-sm font-bold text-on-surface border border-surface-variant/30"
                value={pendingCmUrl}
                onChangeText={setPendingCmUrl}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
            </View>

            <TouchableOpacity
              onPress={handleConfirmPriceFromCM}
              disabled={isFetchingPendingCM}
              className="w-full py-4 bg-primary rounded-full items-center mb-3"
              style={{ opacity: isFetchingPendingCM || !pendingCmUrl.trim() ? 0.5 : 1 }}
            >
              {isFetchingPendingCM
                ? <ActivityIndicator color="#fff" />
                : <Text className="text-white font-black">Fetch da CardMarket</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSkipPrice} className="items-center py-2">
              <Text className="text-on-surface-variant font-bold text-sm">Salta — salva con €0.00</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ---- Language Picker Modal ---- */}
      <Modal visible={showLangPicker} transparent animationType="slide" onRequestClose={() => setShowLangPicker(false)}>
        <TouchableOpacity className="flex-1 bg-black/40 justify-end" activeOpacity={1} onPress={() => setShowLangPicker(false)}>
          <View className="bg-white rounded-t-[40px] px-6 pt-6 pb-10">
            <Text className="text-xl font-black text-primary mb-4">Seleziona Lingua</Text>
            {LANGUAGES.map((lang) => (
              <TouchableOpacity
                key={lang}
                onPress={() => { setManualLanguage(lang); setShowLangPicker(false); }}
                className="flex-row items-center justify-between py-4 border-b border-surface-variant"
              >
                <Text className={`text-lg font-bold ${manualLanguage === lang ? 'text-primary' : 'text-on-surface-variant'}`}>{lang}</Text>
                {manualLanguage === lang && <MaterialIcons name="check-circle" size={22} color="#811cd9" />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ---- Success Overlay ---- */}
      <Modal visible={showSuccess} transparent animationType="fade" onRequestClose={() => setShowSuccess(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center px-8">
          <View className="bg-white rounded-[32px] p-8 w-full items-center"
            style={{ elevation: 24, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 32, shadowOffset: { width: 0, height: 16 } }}>
            <View className="w-20 h-20 rounded-full bg-primary/10 items-center justify-center mb-4">
              <MaterialIcons name="check-circle" size={48} color="#811cd9" />
            </View>
            <Text className="text-2xl font-black text-primary mb-2">Aggiunto!</Text>
            <Text className="text-on-surface-variant text-center font-bold mb-6">
              Il tuo elemento è stato salvato nella collezione.
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowSuccess(false);
                navigation.navigate('Home');
              }}
              className="w-full py-4 bg-primary rounded-full items-center"
            >
              <Text className="text-white font-black text-base">Vai alla Home</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowSuccess(false)} className="mt-3 py-2">
              <Text className="text-on-surface-variant font-bold">Aggiungi un altro</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
