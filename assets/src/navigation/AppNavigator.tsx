// UBICACIÓN: src/navigation/AppNavigator.tsx

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// --- IMPORTAMOS LOS DOS ARCHIVOS ---
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import GameScreen from '../screens/GameScreen';   // (Singular) El que YA tenías (Reproductor)
import GamesScreen from '../screens/GamesScreen'; // (Plural) El que ACABAS de crear (Catálogo)

import { COLORS } from '../constants/theme';

export type RootStackParamList = {
  MainTabs: undefined;
  Game: { gameId: string }; 
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

// MENÚ INFERIOR
function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: 'transparent',
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textDim,
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: any;
          if (route.name === 'Inicio') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Juegos') iconName = focused ? 'game-controller' : 'game-controller-outline';
          else if (route.name === 'Ajustes') iconName = focused ? 'settings' : 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      {/* AQUÍ ESTÁ LA CLAVE: Usamos GamesScreen (Plural) */}
      <Tab.Screen name="Juegos" component={GamesScreen} /> 
      <Tab.Screen name="Ajustes" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// NAVEGACIÓN TOTAL
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
        <Stack.Screen name="MainTabs" component={BottomTabs} />
        {/* El juego se abre "encima" del menú */}
        <Stack.Screen name="Game" component={GameScreen} options={{ animation: 'slide_from_right' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}