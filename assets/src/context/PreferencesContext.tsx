import React, { createContext, useState, useContext } from 'react';

// 1. Definimos qué datos vamos a compartir
type FilterMode = 'chips' | 'dropdown';

interface PreferencesContextType {
  filterMode: FilterMode;
  setFilterMode: (mode: FilterMode) => void;
}

// 2. Creamos el contexto
const PreferencesContext = createContext<PreferencesContextType>({
  filterMode: 'chips', // Valor por defecto
  setFilterMode: () => {},
});

// 3. Creamos el Proveedor (El envoltorio que va en App.tsx)
export const PreferencesProvider = ({ children }: { children: React.ReactNode }) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('chips');

  return (
    <PreferencesContext.Provider value={{ filterMode, setFilterMode }}>
      {children}
    </PreferencesContext.Provider>
  );
};

// 4. Un hook para usarlo fácil
export const usePreferences = () => useContext(PreferencesContext);