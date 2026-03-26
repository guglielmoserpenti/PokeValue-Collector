import React from 'react';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { View } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import ScannerScreen from '../screens/ScannerScreen';
import CardDetailScreen from '../screens/CardDetailScreen';
import CollectionScreen from '../screens/CollectionScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PlaceholderScreen() {
  return <View className="flex-1 bg-surface-bright" />;
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(245, 246, 247, 0.9)',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          borderTopWidth: 0,
          height: 80,
          borderTopLeftRadius: 48,
          borderTopRightRadius: 48,
          shadowColor: '#2c2f30',
          shadowOffset: { width: 0, height: -10 },
          shadowOpacity: 0.06,
        },
        tabBarActiveTintColor: '#811cd9',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontFamily: 'PlusJakartaSans_700Bold',
          fontSize: 10,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          marginBottom: 10
        },
        tabBarIconStyle: {
          marginTop: 10
        }
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="home" size={24} color={color} /> }}
      />
      <Tab.Screen
        name="Collection"
        component={CollectionScreen}
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="style" size={24} color={color} /> }}
      />
      <Tab.Screen
        name="Aggiungi"
        component={ScannerScreen}
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="add-circle-outline" size={28} color={color} /> }}
      />
      <Tab.Screen
        name="Settings"
        component={PlaceholderScreen}
        options={{ tabBarIcon: ({ color }) => <MaterialIcons name="settings" size={24} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="CardDetail" component={CardDetailScreen} />
    </Stack.Navigator>
  );
}
