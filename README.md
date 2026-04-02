# 📊 Rastreador de Hábitos 30 Días - PWA

Una Progressive Web App (PWA) interactiva para rastrear tus hábitos diarios durante 30 días. Construida con Next.js 16, TypeScript, Tailwind CSS y shadcn/ui.

![Habit Tracker](./public/icon-192.png)

## ✨ Características

- 📱 **PWA Instalable** - Funciona como aplicación nativa en móviles y escritorio
- 🔒 **Sin Backend** - Todos los datos se guardan en localStorage
- 📊 **Gráficos Interactivos** - Visualiza tu progreso con gráficos de área y circular
- 🌙 **Modo Oscuro** - Alterna entre tema claro y oscuro
- 📤 **Exportar Datos** - Backup en formato JSON
- 🟢 **Barras de Progreso Verdes** - Visualización clara del progreso por hábito
- 💾 **Persistencia Automática** - Los datos se guardan automáticamente

## 🏗️ Estructura del Proyecto

```
habit-tracker-pwa/
├── 📁 public/
│   ├── icon-192.png          # Icono PWA 192x192
│   ├── icon-512.png          # Icono PWA 512x512
│   ├── manifest.json         # Manifest para PWA
│   └── sw.js                 # Service Worker para offline
│
├── 📁 src/
│   ├── 📁 app/
│   │   ├── globals.css       # Estilos globales con Tailwind
│   │   ├── layout.tsx        # Layout principal de la app
│   │   └── page.tsx          # Componente principal del tracker
│   │
│   ├── 📁 components/
│   │   └── 📁 ui/
│   │       ├── badge.tsx     # Componente Badge
│   │       ├── button.tsx    # Componente Button
│   │       ├── card.tsx      # Componente Card
│   │       ├── progress.tsx  # Componente Progress
│   │       └── scroll-area.tsx # Componente ScrollArea
│   │
│   ├── 📁 lib/
│   │   └── utils.ts          # Utilidades (cn function)
│   │
│   └── 📁 hooks/
│       └── (vacío)           # Hooks personalizados
│
├── next.config.ts            # Configuración de Next.js
├── tailwind.config.ts        # Configuración de Tailwind CSS
├── tsconfig.json             # Configuración de TypeScript
├── postcss.config.mjs        # Configuración de PostCSS
├── package.json              # Dependencias del proyecto
├── next-env.d.ts             # Tipos de Next.js
└── README.md                 # Este archivo
```

## 🚀 Instalación

### Prerrequisitos

- Node.js 18+ 
- npm, yarn, pnpm o bun

### Pasos

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/tu-usuario/habit-tracker-pwa.git
   cd habit-tracker-pwa
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o
   yarn install
   # o
   bun install
   ```

3. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   # o
   yarn dev
   # o
   bun dev
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

## 📦 Construir para Producción

```bash
npm run build
npm run start
```

## 🎯 Uso

1. **Marcar hábitos**: Haz clic en las celdas para alternar entre completado (X) y no completado (0)
2. **Ver progreso**: Los gráficos se actualizan automáticamente
3. **Exportar datos**: Haz clic en "Exportar" para descargar un backup JSON
4. **Reiniciar**: Haz clic en "Reiniciar" para limpiar todos los datos
5. **Modo oscuro**: Haz clic en el icono de luna/sol

## 🛠️ Tecnologías

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Next.js | 16 | Framework React |
| React | 19 | Librería UI |
| TypeScript | 5 | Tipado estático |
| Tailwind CSS | 4 | Estilos |
| shadcn/ui | - | Componentes |
| Recharts | 2 | Gráficos |
| Lucide React | - | Iconos |

## 📱 Instalar como PWA

### En Móvil (Android/iOS)
1. Abre la app en tu navegador
2. Toca el menú (tres puntos o compartir)
3. Selecciona "Añadir a pantalla de inicio" o "Instalar app"

### En Escritorio (Chrome/Edge)
1. Abre la app en tu navegador
2. Haz clic en el icono de instalación en la barra de direcciones
3. O usa el menú: Más herramientas > Crear acceso directo

## 🤝 Contribuir

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 🙏 Agradecimientos

- [shadcn/ui](https://ui.shadcn.com/) - Componentes hermosos
- [Recharts](https://recharts.org/) - Gráficos simples y elegantes
- [Lucide](https://lucide.dev/) - Iconos open source

---

Hecho con 💚 para ayudarte a construir mejores hábitos
