import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../context/PreferencesContext'; // <--- Usamos el hook

export default function SettingsScreen() {
  const { filterMode, setFilterMode } = usePreferences();

  // Componente auxiliar para las opciones de selección
  const SelectionOption = ({ title, mode, icon }: any) => {
    const isSelected = filterMode === mode;
    return (
      <TouchableOpacity 
        style={[
          styles.optionCard, 
          isSelected && { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '20' }
        ]}
        onPress={() => setFilterMode(mode)}
      >
        <Ionicons name={icon} size={24} color={isSelected ? COLORS.primary : COLORS.textDim} />
        <Text style={[styles.optionText, isSelected && { color: COLORS.primary }]}>{title}</Text>
        {isSelected && <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} style={{marginLeft: 'auto'}}/>}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Personalización 🎨</Text>
      
      <Text style={styles.sectionTitle}>Estilo de Filtros</Text>
      <Text style={styles.desc}>Elige cómo quieres filtrar tus juegos:</Text>
      
      <View style={styles.optionsContainer}>
        <SelectionOption title="Chips (Botones)" mode="chips" icon="ellipsis-horizontal-circle" />
        <SelectionOption title="Desplegable (Lista)" mode="dropdown" icon="list-circle" />
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.m, paddingTop: 60 },
  title: { color: COLORS.text, fontSize: 32, fontWeight: 'bold', marginBottom: SPACING.xl },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold', marginBottom: SPACING.s },
  desc: { color: COLORS.textDim, marginBottom: SPACING.m },
  optionsContainer: { gap: SPACING.m },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.m,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: SPACING.m
  },
  optionText: { color: COLORS.textDim, fontSize: 16, fontWeight: '600' }
});