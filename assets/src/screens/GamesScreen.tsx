import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView, 
  Platform, 
  StatusBar,
  Modal, // <--- Importante para la ventana emergente
  Image
} from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../context/PreferencesContext';
import { GAMES_DB, Game } from '../data/games'; // <--- Tu "API" local

const CATEGORIES = ['Todos', 'Arcade', 'Puzzle', 'Acción', 'Horizontal', 'Vertical'];

export default function GamesScreen({ navigation }: any) {
  // --- ESTADOS ---
  const [searchText, setSearchText] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // Estados para el Modal (La ventana de detalle)
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  // Estado global (Viene de Ajustes)
  const { filterMode } = usePreferences();

  // --- LÓGICA ---

  // 1. Al tocar una tarjeta, SOLO abrimos el modal (no jugamos todavía)
  const handleGamePress = (game: Game) => {
    setSelectedGame(game);
    setModalVisible(true);
  };

  // 2. Al dar clic en "JUGAR AHORA" dentro del modal, ahí sí navegamos
  const startGame = () => {
    if (selectedGame) {
      setModalVisible(false); // Cerramos modal
      // Navegamos al reproductor ('Game') enviando el ID
      navigation.navigate('Game', { gameId: selectedGame.id }); 
    }
  };

  // 3. Filtrado de juegos
  const filteredGames = GAMES_DB.filter(game => {
    const matchesSearch = game.title.toLowerCase().includes(searchText.toLowerCase());
    let matchesCategory = true;
    
    if (activeCategory !== 'Todos') {
       if (activeCategory === 'Horizontal' || activeCategory === 'Vertical') {
         matchesCategory = game.orientation === activeCategory;
       } else {
         matchesCategory = game.category === activeCategory;
       }
    }
    return matchesSearch && matchesCategory;
  });

  // --- COMPONENTES VISUALES (Renderers) ---

  const renderChips = () => (
    <View style={{ height: 50 }}>
      <FlatList 
        horizontal 
        data={CATEGORIES} 
        showsHorizontalScrollIndicator={false} 
        keyExtractor={i => i} 
        contentContainerStyle={{ paddingVertical: SPACING.s }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.chip, activeCategory === item && styles.chipActive]} 
            onPress={() => setActiveCategory(item)}
          >
            <Text style={[styles.chipText, activeCategory === item && styles.chipTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  const renderDropdown = () => (
    <View style={styles.dropdownContainer}>
      <TouchableOpacity style={styles.dropdownButton} onPress={() => setIsDropdownOpen(!isDropdownOpen)} activeOpacity={0.8}>
        <Text style={styles.dropdownButtonText}>Filtro: <Text style={{color: COLORS.primary}}>{activeCategory}</Text></Text>
        <Ionicons name={isDropdownOpen ? "chevron-up" : "chevron-down"} size={20} color={COLORS.text} />
      </TouchableOpacity>
      
      {isDropdownOpen && (
        <View style={styles.dropdownList}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat} style={styles.dropdownItem} onPress={() => { setActiveCategory(cat); setIsDropdownOpen(false); }}>
              <Text style={[styles.dropdownText, activeCategory === cat && {color: COLORS.primary, fontWeight: 'bold'}]}>{cat}</Text>
              {activeCategory === cat && <Ionicons name="checkmark" size={16} color={COLORS.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const renderGameItem = ({ item }: { item: Game }) => (
    <TouchableOpacity 
      style={[styles.gameCard, { borderColor: item.color }]} 
      onPress={() => handleGamePress(item)} 
      activeOpacity={0.7}
    >
      <View style={[styles.gameIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={32} color={item.color} />
      </View>
      <View style={styles.gameInfo}>
        <Text style={styles.gameTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.gameSub}>{item.category}</Text>
      </View>
    </TouchableOpacity>
  );

  // --- RENDER PRINCIPAL ---
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explorar 🔍</Text>
        
        {/* BUSCADOR */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.textDim} />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Buscar..." 
            placeholderTextColor={COLORS.textDim} 
            value={searchText} 
            onChangeText={setSearchText} 
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.textDim} />
            </TouchableOpacity>
          )}
        </View>

        {/* FILTROS (Chips o Dropdown) */}
        <View style={{ marginBottom: SPACING.m, zIndex: 100 }}>
          {filterMode === 'chips' ? renderChips() : renderDropdown()}
        </View>
      </View>

      {/* GRID DE JUEGOS */}
      <FlatList 
        data={filteredGames} 
        renderItem={renderGameItem} 
        keyExtractor={item => item.id} 
        numColumns={2} 
        columnWrapperStyle={styles.row} 
        contentContainerStyle={styles.listContent} 
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="file-tray-outline" size={50} color={COLORS.textDim} />
            <Text style={{ color: COLORS.textDim, marginTop: 10 }}>No se encontraron juegos.</Text>
          </View>
        }
      />

      {/* --- MODAL (VENTANA EMERGENTE) --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { borderColor: selectedGame?.color || COLORS.primary }]}>
            
            {/* Header del Modal */}
            <View style={styles.modalHeader}>
                <Ionicons name={selectedGame?.icon as any} size={50} color={selectedGame?.color} />
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Título y Tags */}
            <Text style={styles.modalTitle}>{selectedGame?.title}</Text>
            
            <View style={styles.tagContainer}>
                <View style={[styles.tag, { backgroundColor: COLORS.surface }]}>
                    <Text style={styles.tagText}>{selectedGame?.category}</Text>
                </View>
                <View style={[styles.tag, { backgroundColor: COLORS.surface }]}>
                    <Text style={styles.tagText}>
                        {selectedGame?.orientation === 'Vertical' ? '📱 Vertical' : '💻 Horizontal'}
                    </Text>
                </View>
            </View>
            
            <Text style={styles.modalDesc}>{selectedGame?.description || "Sin descripción."}</Text>

            {/* BOTÓN JUGAR (La acción final) */}
            <TouchableOpacity 
                style={[styles.playButton, { backgroundColor: selectedGame?.color }]}
                onPress={startGame}
            >
                <Ionicons name="play" size={24} color="black" style={{marginRight: 8}}/>
                <Text style={styles.playButtonText}>JUGAR AHORA</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { paddingHorizontal: SPACING.m, paddingBottom: SPACING.s, backgroundColor: COLORS.background, zIndex: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.m, marginTop: SPACING.s },
  
  // Buscador
  searchContainer: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: SPACING.m, borderRadius: 12, alignItems: 'center', marginBottom: SPACING.m },
  searchInput: { flex: 1, color: COLORS.text, marginLeft: SPACING.s, fontSize: 16 },
  
  // Chips
  chip: { paddingHorizontal: SPACING.m, paddingVertical: 6, borderRadius: 20, backgroundColor: COLORS.surface, marginRight: SPACING.s, borderWidth: 1, borderColor: 'transparent' },
  chipActive: { backgroundColor: COLORS.primary + '20', borderColor: COLORS.primary },
  chipText: { color: COLORS.textDim, fontWeight: '600' },
  chipTextActive: { color: COLORS.primary },
  
  // Dropdown
  dropdownContainer: { position: 'relative', zIndex: 200 },
  dropdownButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.surface },
  dropdownButtonText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  dropdownList: { position: 'absolute', top: 55, left: 0, right: 0, backgroundColor: COLORS.surface, borderRadius: 12, padding: 8, borderWidth: 1, borderColor: COLORS.primary + '40', shadowColor: "#000", shadowOffset: {width:0, height:4}, shadowOpacity: 0.5, elevation: 10 },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 10, flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)' },
  dropdownText: { color: COLORS.textDim, fontSize: 14 },
  
  // Grid y Tarjetas
  listContent: { padding: SPACING.m, paddingTop: 0 },
  row: { justifyContent: 'space-between' },
  gameCard: { width: '48%', backgroundColor: COLORS.surface, borderRadius: 16, padding: SPACING.m, marginBottom: SPACING.m, borderWidth: 1, elevation: 3 },
  gameIcon: { width: 50, height: 50, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: SPACING.m },
  gameInfo: {},
  gameTitle: { color: COLORS.text, fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
  gameSub: { color: COLORS.textDim, fontSize: 11 },
  emptyState: { alignItems: 'center', marginTop: 50 },

  // Estilos del Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1a1a', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: SPACING.xl, paddingBottom: 50, borderWidth: 1, borderBottomWidth: 0, shadowColor: "#000", shadowOffset: { width: 0, height: -5 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.m },
  closeButton: { padding: 8, backgroundColor: COLORS.surface, borderRadius: 20 },
  modalTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, marginBottom: SPACING.s },
  modalDesc: { fontSize: 16, color: COLORS.textDim, lineHeight: 24, marginBottom: SPACING.xl },
  tagContainer: { flexDirection: 'row', marginBottom: SPACING.l, gap: 10 },
  tag: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  tagText: { color: '#ddd', fontSize: 12, fontWeight: '600' },
  playButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, borderRadius: 16, shadowColor: "#fff", shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 10 },
  playButtonText: { color: 'black', fontWeight: 'bold', fontSize: 18, letterSpacing: 1 }
});