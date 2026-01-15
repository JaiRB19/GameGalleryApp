# 🎮 GameGallery

**GameGallery** es una aplicación móvil moderna desarrollada con React Native y Expo que permite explorar, gestionar y "jugar" (simulación) una colección de minijuegos retro y arcade.

![Banner](https://via.placeholder.com/800x400?text=GameGallery+Preview)

## 🚀 Características

-   **Catálogo de Juegos**: Explora una lista curada de juegos con estilos visuales únicos.
-   **Interfaz Inmersiva**: Diseño oscuro "Dark Mode" con colores neón vibrantes.
-   **Navegación Fluida**: Sistema de navegación por pestañas y stacks nativos.
-   **Preferencias de Usuario**: Personalización de la interfaz (ej. modo de filtros) usando Context API.
-   **Multi-plataforma**: Compatible con iOS y Android (y Web).

## 🛠 Tecnologías

Este proyecto utiliza tecnologías modernas del ecosistema React Native:

-   **[React Native](https://reactnative.dev/)**: Framework principal.
-   **[Expo](https://expo.dev/) (SDK 54)**: Plataforma de desarrollo y build tool.
-   **[TypeScript](https://www.typescriptlang.org/)**: Tipado estático para mayor robustez.
-   **[React Navigation 7](https://reactnavigation.org/)**: Navegación avanzada (Stack + Bottom Tabs).
-   **Context API**: Gestión del estado global ligero.

## 📂 Estructura del Proyecto

El código fuente principal se encuentra en `assets/src`:

```
assets/src/
├── components/   # Componentes UI reutilizables
├── constants/    # Temas, colores y configuraciones globales
├── context/      # Contextos de React (ej. PreferencesContext)
├── data/         # Datos estáticos (lista de juegos)
├── navigation/   # Configuración de rutas y navegación
├── screens/      # Pantallas principales (Home, Games, Settings, etc.)
├── types/        # Definiciones de tipos TypeScript
└── utils/        # Funciones auxiliares
```

## ⚡️ Instalación y Uso

1.  **Clonar el repositorio**:
    ```bash
    git clone https://github.com/tu-usuario/GameGallery.git
    cd GameGallery
    ```

2.  **Instalar dependencias**:
    ```bash
    npm install
    # o
    yarn install
    ```

3.  **Iniciar el servidor de desarrollo**:
    ```bash
    npx expo start
    ```

4.  **Ejecutar en tu dispositivo**:
    -   Escanea el código QR con la app **Expo Go** (Android) o la cámara (iOS).
    -   O presiona `a` para abrir en emulador Android, `i` para simulador iOS.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Si tienes ideas para nuevos "minijuegos" o mejoras en la UI:

1.  Haz un Fork del proyecto.
2.  Crea tu rama (`git checkout -b feature/AmazingGame`).
3.  Haz Commit de tus cambios (`git commit -m 'Add AmazingGame'`).
4.  Haz Push a la rama (`git push origin feature/AmazingGame`).
5.  Abre un Pull Request.

## 📄 Licencia

Este proyecto está bajo la Licencia [MIT](LICENSE).
