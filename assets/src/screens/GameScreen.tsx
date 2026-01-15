import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform, TouchableOpacity } from 'react-native';
import { WebView } from 'react-native-webview';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { GAMES_DB } from '../data/games';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

// TUS JUEGOS
import { cubeGameHTML } from '../../games/cube-runner/game';
import { neonVoidHTML } from '../../games/neon-void/game';
import { f1ReflexHTML } from '../../games/f1-reflex/game';
import { cyberSnakeHTML } from '../../games/cyber-snake/game';
import { lifeSyncClickerHTML } from '../../games/lifesync-clicker/game';

const GAMES_MAP: Record<string, string> = {
  'cube-runner': cubeGameHTML,
  'neon-void': neonVoidHTML,
  'f1-reflex': f1ReflexHTML,
  'cyber-snake': cyberSnakeHTML,
  'lifesync-clicker': lifeSyncClickerHTML,
};

export default function GameScreen({ route, navigation }: any) {
  const { gameId } = route.params || { gameId: 'cube-runner' };
  const gameHtml = GAMES_MAP[gameId];
  const gameData = GAMES_DB.find(g => g.id === gameId);
  
  const webViewRef = useRef<WebView>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Configuración de Orientación
  useEffect(() => {
    if (Platform.OS !== 'web' && gameData) {
      const lock = async () => {
        if (gameData.orientation === 'Horizontal') {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
        } else {
          await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        }
      };
      lock();
    }
    return () => {
      if (Platform.OS !== 'web') ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, [gameData]);

  // 2. CARGAR DATOS GUARDADOS
  const loadGameData = async () => {
    try {
      const savedData = await AsyncStorage.getItem(`@game_data_${gameId}`);
      if (savedData && webViewRef.current) {
        const script = `
          if(typeof loadData === 'function') {
             loadData(${savedData});
          }
        `;
        webViewRef.current.injectJavaScript(script);
      }
    } catch (e) {
      console.error("Error cargando datos", e);
    }
  };

  // 3. EL PUENTE: Recibir mensajes del HTML
  const handleMessage = async (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      
      if (data.type === 'SAVE') {
        await AsyncStorage.setItem(`@game_data_${gameId}`, JSON.stringify(data.payload));
      }

      if (data.type === 'HAPTIC') {
        if (data.style === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (data.style === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (data.style === 'heavy') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        if (data.style === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        if (data.style === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }

      if (data.type === 'EXIT') {
        navigation.goBack();
      }

    } catch (e) {
      // Ignorar mensajes no JSON
    }
  };

  if (!gameHtml) return null;

  return (
    <View style={styles.container}>
      {Platform.OS === 'web' ? (
        <iframe srcDoc={gameHtml} style={{ width: '100%', height: '100%', border: 'none' }} />
      ) : (
        <WebView 
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: gameHtml }} 
          style={[styles.webview, { backgroundColor: COLORS.background }]} // <--- CORREGIDO: En style
          javaScriptEnabled={true}
          onMessage={handleMessage}
          onLoadEnd={() => {
            setIsLoaded(true);
            loadGameData();
          }}
        />
      )}

      {!isLoaded && Platform.OS !== 'web' && (
        <ActivityIndicator size="large" color={COLORS.primary} style={styles.loading} />
      )}

      <TouchableOpacity style={styles.floatingExit} onPress={() => navigation.goBack()}>
        <Ionicons name="close-circle" size={40} color="rgba(255,255,255,0.5)" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  webview: { flex: 1, backgroundColor: 'black' },
  loading: { position: 'absolute', top: '50%', left: '50%', marginLeft: -20, marginTop: -20 },
  floatingExit: { position: 'absolute', top: 20, right: 20, zIndex: 100 },
});