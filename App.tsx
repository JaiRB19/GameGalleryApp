import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './assets/src/navigation/AppNavigator';
import { PreferencesProvider } from './assets/src/context/PreferencesContext';

export default function App() {
  return (
    <SafeAreaProvider>
      {/* Envolvemos la navegación con el proveedor */}
      <PreferencesProvider> 
        <AppNavigator />
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}