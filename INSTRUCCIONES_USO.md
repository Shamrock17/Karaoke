# App de Gestión de Karaoke "The Shamrock" 🎤

## Descripción
Aplicación completa de gestión de fila para karaoke con reproducción automática de videos de YouTube en el panel de administrador.

## Características Principales

### 🎵 Para Clientes (Vista Móvil)
- **Registro rápido**: Solo necesitas tu nombre para empezar
- **Búsqueda YouTube**: Busca cualquier canción de karaoke directamente
- **Añadir a fila**: Agrega tus canciones favoritas con un clic
- **Ver posición**: Mira en tiempo real cuándo te toca cantar
- **Acceso QR**: Escanea el código QR desde tu móvil

### 🎛️ Para Administrador
- **Reproductor YouTube integrado**: Las canciones se reproducen automáticamente
- **Control manual**: Botón "Siguiente" para avanzar a la siguiente canción
- **Código QR flotante**: Siempre visible en la esquina superior derecha (incluso en fullscreen)
- **Búsqueda de canciones**: El admin también puede buscar y añadir canciones
- **Gestión completa**: Ver, eliminar o completar canciones
- **Estadísticas en vivo**: Contador de pendientes y completadas
- **Actualización automática**: La fila se actualiza cada 3 segundos

### 🎨 Diseño
- Tema irlandés elegante (verde esmeralda y dorado)
- Inspirado en The Shamrock Pub
- Responsive y optimizado para móvil y desktop

## Cómo Usar

### 1. Página Principal (/)
- Muestra el código QR para que los clientes accedan
- Botón "Ir a Vista Cliente" para acceso directo
- Botón "Acceso Administrador" para el panel de control

### 2. Vista Cliente (/client)
**Paso 1: Registro**
- Ingresa tu nombre
- Click en "Comenzar"

**Paso 2: Buscar Canción**
- Ve a la pestaña "Buscar"
- Escribe el nombre de la canción (automáticamente busca versiones karaoke)
- Click en "Buscar"

**Paso 3: Añadir a Fila**
- Selecciona la canción deseada
- Click en "Añadir"
- La canción se agregará a la fila

**Paso 4: Ver tu Posición**
- Ve a la pestaña "Fila"
- Tu canción estará resaltada en dorado
- Verás tu posición en la esquina superior derecha

### 3. Vista Administrador (/admin)
**Login:**
- Ingresa tu nombre de administrador
- Click en "Iniciar Sesión"

**Código QR:**
- Aparece flotante en la esquina superior derecha
- Se mantiene visible incluso en pantalla completa de YouTube
- Click en la X para ocultarlo temporalmente
- Click en el botón de QR para mostrarlo nuevamente

**Reproductor de Video:**
- Aparece automáticamente cuando hay canciones en la fila
- Muestra la primera canción de la cola
- Se reproduce automáticamente con autoplay
- Información del cantante actual

**Controles:**
- **Botón "SKIP"**: Saltar canción actual (útil cuando el cliente no está presente)
- **Botón "Siguiente"**: Marca la canción actual como completada y pasa a la siguiente
- **Botón "Completar" (✓)**: Marca canción como completada sin avanzar
- **Botón "Eliminar" (🗑️)**: Elimina la canción de la fila

**Pestañas:**
- **Pendientes**: Canciones en espera
- **Buscar**: Buscar y añadir canciones como administrador
- **Completadas**: Historial de canciones cantadas

**Buscar Canciones (Admin):**
- Click en pestaña "Buscar"
- Escribe el nombre de la canción
- Click en "Buscar"
- Selecciona y añade canciones a la fila
- Las canciones añadidas por admin aparecen con etiqueta "(Admin)"

## Flujo de Trabajo Recomendado

### Para el Karaoke Night:
1. **Proyectar** el código QR en una pantalla visible
2. **Abrir** el panel de administrador en la computadora principal
3. Los **clientes escanean** el QR y añaden canciones
4. El administrador **ve y controla** la reproducción
5. Al terminar cada canción, click en **"Siguiente"**
6. ¡Repetir y disfrutar! 🎉

## URLs de Acceso

- **Página Principal**: `http://localhost:3000/`
- **Cliente**: `http://localhost:3000/client`
- **Administrador**: `http://localhost:3000/admin`

## Tecnología

- **Frontend**: React con diseño Tailwind CSS
- **Backend**: FastAPI (Python)
- **Base de Datos**: MongoDB
- **API Externa**: YouTube Data API v3
- **Reproductor**: YouTube iframe con autoplay

## Configuración

### Variables de Entorno (ya configuradas)
- `YOUTUBE_API_KEY`: API key para búsqueda de YouTube
- `MONGO_URL`: Conexión a MongoDB
- `DB_NAME`: shamrock_karaoke

## Funciones Adicionales

### Actualización en Tiempo Real
- Cliente: cada 5 segundos
- Admin: cada 3 segundos

### Notificaciones
- Confirmaciones al añadir canciones
- Alertas de errores
- Feedback de acciones del admin

## Soporte

La aplicación está completamente funcional y lista para usar. 

¡Disfruta tu noche de karaoke en The Shamrock! 🍀🎤
