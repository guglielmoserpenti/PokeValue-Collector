import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Card {
  id: string;
  name: string;
  set: string;
  rarity: string;
  price: string;
  image: string;
  dateAdded: number;
  condition?: string;
  language?: string;
  basePrice?: number;
  quantity: number;
  isProduct?: boolean;
  cmUrl?: string;       // CardMarket product page URL (for price refresh)
}

const STORAGE_KEY = '@pokevalue_collection';

export const CONDITION_MULTIPLIERS: Record<string, number> = {
  'Mint': 1.1,
  'Near Mint': 1.0,
  'Excellent': 0.85,
  'Good': 0.7,
  'Lightly Played': 0.6,
  'Played': 0.4,
  'Poor': 0.2
};

export const LANGUAGE_MULTIPLIERS: Record<string, number> = {
  'Italiano': 1.0,
  'English': 1.0,
  'Japanese': 1.1,
  'Français': 0.9,
  'Deutsch': 0.9,
  'Español': 0.8
};

export const calculateAdjustedPrice = (base: number, condition: string = 'Near Mint', language: string = 'Italiano'): string => {
  const cMult = CONDITION_MULTIPLIERS[condition] || 1.0;
  const lMult = LANGUAGE_MULTIPLIERS[language] || 1.0;
  const adjusted = base * cMult * lMult;
  return `€${adjusted.toFixed(2)}`;
};

export const saveCard = async (card: Omit<Card, 'dateAdded'>) => {
  try {
    const existingCollectionJson = await AsyncStorage.getItem(STORAGE_KEY);
    const existingCollection: Card[] = existingCollectionJson ? JSON.parse(existingCollectionJson) : [];
    
    const newCard: Card = {
      ...card,
      dateAdded: Date.now(),
      quantity: card.quantity || 1 // Ensure quantity is at least 1
    };
    
    const updatedCollection = [newCard, ...existingCollection];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCollection));
    return updatedCollection;
  } catch (error) {
    console.error('Error saving card:', error);
    throw error;
  }
};

export const getCollection = async (): Promise<Card[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error getting collection:', error);
    return [];
  }
};

export const removeCard = async (id: string) => {
  try {
    const existingCollectionJson = await AsyncStorage.getItem(STORAGE_KEY);
    const existingCollection: Card[] = existingCollectionJson ? JSON.parse(existingCollectionJson) : [];
    
    const updatedCollection = existingCollection.filter(c => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCollection));
    return updatedCollection;
  } catch (error) {
    console.error('Error removing card:', error);
    throw error;
  }
};

export const updateCard = async (id: string, updates: Partial<Card>) => {
  try {
    const existingCollectionJson = await AsyncStorage.getItem(STORAGE_KEY);
    const existingCollection: Card[] = existingCollectionJson ? JSON.parse(existingCollectionJson) : [];
    
    const updatedCollection = existingCollection.map(c => 
      c.id === id ? { ...c, ...updates } : c
    );
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCollection));
    return updatedCollection;
  } catch (error) {
    console.error('Error updating card:', error);
    throw error;
  }
};

export const getTotalValue = (collection: Card[]): string => {
  const total = collection.reduce((sum, card) => {
    const val = parseFloat(card.price.replace(/[^0-9.-]+/g,""));
    const quantity = card.quantity || 1;
    return sum + (isNaN(val) ? 0 : val * quantity);
  }, 0);
  
  return `€${total.toFixed(2)}`;
};
