// src/data/games.ts

export interface Game {
  id: string;
  title: string;
  description: string;
  category: string;
  orientation: 'Vertical' | 'Horizontal';
  color: string;
  icon: string;
}

export const GAMES_DB: Game[] = [
  // TUS JUEGOS ANTERIORES
  { 
    id: 'cube-runner', 
    title: 'Cube Runner', 
    description: 'Esquiva obstáculos a toda velocidad en un entorno neón.',
    category: 'Arcade', 
    orientation: 'Horizontal', 
    color: '#00D4FF',
    icon: 'cube-outline'
  },
  { 
    id: 'neon-void', 
    title: 'Neon Void', 
    description: 'Defiende la galaxia. Shooter vertical estilo retro.',
    category: 'Acción', 
    orientation: 'Vertical', 
    color: '#9D00FF',
    icon: 'rocket-outline'
  },

  // --- TUS NUEVOS JUEGOS ---
  
  { 
    id: 'f1-reflex', 
    title: 'F1 Reflex', 
    description: '¿Tienes reflejos de piloto? Toca cuando se apaguen las luces.',
    category: 'Simulación', 
    orientation: 'Horizontal', 
    color: '#FF3B30', // Rojo Ferrari
    icon: 'stopwatch-outline' // O usa 'car-sport-outline'
  },
  
  { 
    id: 'cyber-snake', 
    title: 'Cyber Snake', 
    description: 'El clásico de Nokia, remasterizado al estilo Cyberpunk.',
    category: 'Arcade', 
    orientation: 'Vertical', 
    color: '#00FF9D', // Verde Neón
    icon: 'hardware-chip-outline' // Toque tecnológico
  },
  
  { 
    id: 'lifesync-clicker', 
    title: 'LifeSync Clicker', 
    description: 'Acumula riqueza virtual. ¡El dinero nunca duerme!',
    category: 'Puzzle', // O Simulación
    orientation: 'Vertical', 
    color: '#F1C40F', // Dorado Dinero
    icon: 'cash-outline'
  }
];