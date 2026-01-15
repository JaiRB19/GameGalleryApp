import React from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Dimensions, StatusBar, Linking
} from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GAMES_DB, Game } from '../data/games';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  
  // LOGICA MOCK
  const featuredGame = GAMES_DB.find(g => g.id === 'lifesync-clicker') || GAMES_DB[0]; 
  const continuePlaying = GAMES_DB.slice(0, 2); 
  const trending = GAMES_DB.slice(2, 5); 

  // --- COMPONENTES AUXILIARES ---

  const renderSectionHeader = (title: string) => (
    <Text style={styles.sectionTitle}>{title}</Text>
  );

  const renderGameCard = (game: Game, isLarge = false) => (
    <TouchableOpacity 
      key={game.id}
      style={[styles.card, isLarge ? styles.cardLarge : styles.cardNormal]}
      onPress={() => navigation.navigate('Game', { gameId: game.id })}
      activeOpacity={0.8}
    >
      <View style={[styles.cardImagePlaceholder, { backgroundColor: game.color }]}>
        <Ionicons name={game.icon as any} size={isLarge ? 40 : 24} color="rgba(0,0,0,0.5)" />
      </View>
      
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.cardOverlay}>
        <Text style={styles.cardTitle} numberOfLines={1}>{game.title}</Text>
        {isLarge && <Text style={styles.cardSub}>{game.category}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* === HERO SECTION INMERSIVA (Sin Header Flotante) === */}
        <View style={styles.heroContainer}>
          <View style={[styles.heroBackground, { backgroundColor: featuredGame.color }]}>
             <Ionicons name={featuredGame.icon as any} size={200} color="rgba(255,255,255,0.1)" style={{position:'absolute', right: -20, bottom: -20}}/>
          </View>

          <LinearGradient 
            colors={['transparent', 'rgba(10,10,12, 0.2)', '#0a0a0c']} 
            style={styles.heroGradient} 
          />

          <View style={styles.heroContent}>
            <View style={styles.heroTag}>
              <Text style={styles.heroTagText}>JUEGO DE LA SEMANA</Text>
            </View>
            <Text style={styles.heroTitle}>{featuredGame.title}</Text>
            <Text style={styles.heroDesc} numberOfLines={2}>{featuredGame.description}</Text>

            <View style={styles.heroButtons}>
              <TouchableOpacity 
                style={styles.playButton}
                onPress={() => navigation.navigate('Game', { gameId: featuredGame.id })}
              >
                <Ionicons name="play" size={20} color="black" />
                <Text style={styles.playButtonText}>Jugar</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.infoButton}
                onPress={() => Linking.openURL('https://lifesync.com.mx/')}
              >
                <Ionicons name="information-circle-outline" size={24} color="white" />
                <Text style={styles.infoButtonText}>Info</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* === FILAS DE CONTENIDO === */}
        
        <View style={styles.rowContainer}>
          {renderSectionHeader("Seguir Jugando 🔄")}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowScroll}>
            {continuePlaying.map(g => renderGameCard(g, true))}
          </ScrollView>
        </View>

        <View style={styles.rowContainer}>
          {renderSectionHeader("Tendencias 🔥")}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowScroll}>
            {trending.map(g => renderGameCard(g, false))}
          </ScrollView>
        </View>
        
        <View style={styles.rowContainer}>
          {renderSectionHeader("Categorías")}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowScroll}>
            {['Acción', 'Puzzle', 'Arcade', 'Simulación'].map((cat, i) => (
              <TouchableOpacity key={i} style={styles.categoryPill}>
                <Text style={styles.categoryText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0c' },
  
  // HERO
  heroContainer: { height: height * 0.55, width: '100%', position: 'relative' },
  heroBackground: { width: '100%', height: '100%', justifyContent:'center', alignItems:'center' },
  heroGradient: { position: 'absolute', bottom: 0, width: '100%', height: '100%' },
  heroContent: { position: 'absolute', bottom: 0, width: '100%', padding: SPACING.m, paddingBottom: SPACING.l },
  heroTag: { backgroundColor: COLORS.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, alignSelf: 'center', marginBottom: 8 },
  heroTagText: { color: 'black', fontWeight: 'bold', fontSize: 10 },
  heroTitle: { color: 'white', fontSize: 36, fontWeight: '900', textAlign: 'center', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 10 },
  heroDesc: { color: '#ccc', fontSize: 14, textAlign: 'center', marginBottom: 20, paddingHorizontal: 20 },
  
  heroButtons: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  playButton: { flexDirection: 'row', backgroundColor: 'white', paddingVertical: 10, paddingHorizontal: 30, borderRadius: 4, alignItems: 'center', gap: 6 },
  playButtonText: { color: 'black', fontWeight: 'bold', fontSize: 16 },
  infoButton: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 4, alignItems: 'center', gap: 6 },
  infoButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },

  // FILAS
  rowContainer: { marginBottom: 24 },
  sectionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginLeft: SPACING.m, marginBottom: 12 },
  rowScroll: { paddingHorizontal: SPACING.m, gap: 12 },
  
  // TARJETAS
  card: { borderRadius: 12, overflow: 'hidden', position: 'relative' },
  cardLarge: { width: 160, height: 220 },
  cardNormal: { width: 120, height: 160 },
  cardImagePlaceholder: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  cardOverlay: { position: 'absolute', bottom: 0, width: '100%', height: '50%', justifyContent: 'flex-end', padding: 10 },
  cardTitle: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  cardSub: { color: '#ccc', fontSize: 12 },

  // PILLS
  categoryPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#333', backgroundColor: '#1a1a1a' },
  categoryText: { color: '#eee', fontSize: 12, fontWeight: '600' },
});