<div align="center">

# 🎭 Logic Tale
### Estudio Web de Historias Interactivas con Verificador Lógico de Tramas

![SWI-Prolog](https://img.shields.io/badge/SWI--Prolog-9.0%2B-1f4e79?style=for-the-badge&logo=prolog&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![React Flow](https://img.shields.io/badge/React_Flow-v13-FF0072?style=for-the-badge&logo=react&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**Una aplicación web de ficción ramificada respaldada por un motor declarativo en SWI-Prolog.**

Explora múltiples aventuras en un **Modo Historia** inmersivo acompañado por **Lumi** (tu slime guía lógico), o cambia al **Modo Crear** para escribir guiones en un mini-lenguaje declarativo, visualizar su grafo interactivo y ejecutar un **Verificador Lógico de Tramas** antes de jugar.

🔗 **[Abrir Demo en Vivo (GitHub Pages)](https://dimoon2.github.io/Logic-Tale/)**

---

## ✨ Características Principales

</div>

<table align="center">
<tr>
<td width="50%" valign="top" align="center">

### 🎮 Modo Historia & Motor de Juego
- **Catálogo dinámico** por géneros desde `stories/*.story`
- **Atmósferas visuales** y tipografía editorial según el género
- Inventario visual con **emojis inteligentes**
- Botón **Deshacer paso** y barra de progreso
- **Lumi (Prolog AI):** hasta **3 pistas por partida** calculadas en espacio de estados

</td>
<td width="50%" valign="top" align="center">

### 🧠 Verificador Lógico
- Detección de **escenas inalcanzables**
- **Finales imposibles** y **callejones sin salida**
- **Bucles inevitables** y **referencias rotas**
- Objetos **sin uso** o **inexistentes**
- **Puntuación de salud lógica (0–100)** y cobertura
- **Rutas de solución óptimas** hacia cada final

</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">

### 🕸️ Mapa Visual Interactivo
- Grafo dirigido con **React Flow + Dagre**
- Enrutamiento limpio (`smoothstep`), zoom y minimapa
- Nodos arrastrables y resaltado de la escena actual
- Inspector completo al hacer clic en nodos o flechas

</td>
<td width="50%" valign="top" align="center">

### 📝 Modo Crear & Mini-Lenguaje
- Editor redimensionable con **resaltado de sintaxis**
- **Importar y exportar** guiones (`.story`)
- Ventana modal de **Instrucciones y Sintaxis**
- Parser basado en **DCGs** con error exacto por línea
- **Modo oscuro** por defecto y diseño responsive

</td>
</tr>
</table>

<div align="center">

---

## 🏗️ Arquitectura del Sistema

> Arquitectura **desacoplada de tres capas** para máxima modularidad.

</div>

<div align="left">

```text
┌─────────────────────────────────────────────────────────────┐
│  🎨 CAPA DE PRESENTACIÓN  (web/)                            │
│  React · TypeScript · Tailwind CSS v4 · React Flow + Dagre  │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / JSON (REST + CORS)
┌──────────────────────────▼──────────────────────────────────┐
│  🌐 CAPA DE COMUNICACIÓN  (api/src/server.pl)               │
│  API REST nativa de SWI-Prolog · Control de concurrencia    │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  🧠 CAPA LÓGICA  (api/src/)                                  │
│  ├── parser.pl     DCGs → hechos dinámicos                  │
│  ├── verifier.pl   Exploración en espacio de estados        │
│  ├── engine.pl     Motor de juego, inventario y pistas      │
│  └── catalog.pl    Lectura dinámica de stories/*.story      │
└─────────────────────────────────────────────────────────────┘
```

</div>

<div align="center">

### 🔍 Detalle de los módulos lógicos

</div>

<table align="center">
<tr>
<th>Módulo</th>
<th>Responsabilidad</th>
</tr>
<tr>
<td align="center"><b><code>parser.pl</code></b></td>
<td>Analizador sintáctico basado en <b>DCGs</b> (<i>scannerless parsing</i>). Traduce el texto del guion a hechos dinámicos (<code>assertz/1</code>, <code>retractall/1</code>) con localización exacta de errores por número de línea.</td>
</tr>
<tr>
<td align="center"><b><code>verifier.pl</code></b></td>
<td>Explorador en espacio de estados <code>(EscenaActual, InventarioOrdenado)</code> con poda de ciclos, corte (<code>!</code>), negación por fallo (<code>\+</code>) y predicados de segundo orden (<code>findall/3</code>). Calcula anomalías, métricas de salud y rutas mínimas.</td>
</tr>
<tr>
<td align="center"><b><code>engine.pl</code></b></td>
<td>Motor de juego puro que evalúa la escena actual, actualiza el inventario, valida transiciones y calcula pistas en tiempo real (<code>compute_hint/3</code>) mediante BFS desde el estado actual.</td>
</tr>
<tr>
<td align="center"><b><code>catalog.pl</code></b></td>
<td>Escanea automáticamente la carpeta <code>stories/</code> en UTF-8, extrae título, género y descripción desde las cabeceras y ordena el catálogo de historias.</td>
</tr>
</table>

<div align="center">

---

## 🛡️ Capacidades del Verificador Lógico

Antes de iniciar la partida, Prolog analiza formalmente toda la trama y reporta:

</div>

<table align="center">
<tr>
<th>#</th>
<th>Análisis</th>
<th>Descripción</th>
</tr>
<tr>
<td align="center">1️⃣</td>
<td align="center">🚫 <b>Escenas inalcanzables</b></td>
<td>Escenas declaradas a las que nunca se puede llegar desde <code>inicio</code> (incluyendo el motivo si falta algún objeto).</td>
</tr>
<tr>
<td align="center">2️⃣</td>
<td align="center">🏁 <b>Finales imposibles</b></td>
<td>Escenas finales que exigen un objeto que nunca se entrega o carecen de ruta válida.</td>
</tr>
<tr>
<td align="center">3️⃣</td>
<td align="center">🕳️ <b>Callejones sin salida</b></td>
<td>Escenas sin opciones que no fueron marcadas como <code>final</code>.</td>
</tr>
<tr>
<td align="center">4️⃣</td>
<td align="center">🔁 <b>Bucles inevitables</b></td>
<td>Ciclos donde el jugador queda atrapado sin posibilidad de alcanzar ningún final.</td>
</tr>
<tr>
<td align="center">5️⃣</td>
<td align="center">🔗 <b>Referencias rotas</b></td>
<td>Opciones que apuntan a escenas no declaradas en el guion.</td>
</tr>
<tr>
<td align="center">6️⃣</td>
<td align="center">🎒 <b>Auditoría de objetos y salud</b></td>
<td>Detecta objetos otorgados sin uso, objetos requeridos inexistentes, advertencias narrativas y calcula una <b>puntuación de salud (0–100)</b>.</td>
</tr>
<tr>
<td align="center">7️⃣</td>
<td align="center">🗺️ <b>Rutas de solución</b></td>
<td>Secuencia paso a paso <b>más corta</b> desde <code>inicio</code> hasta cada final válido.</td>
</tr>
</table>

<div align="center">

---

## 📖 Sintaxis del Mini-Lenguaje

> Todas las instrucciones terminan en punto (`.`). La escena inicial obligatoria es `inicio`. Se admiten comentarios con `%`.

</div>

<div align="left">

```prolog
% Ejemplo mínimo de historia
escena(inicio).
  texto('Despiertas frente a un bosque oscuro. Hay una antorcha en el suelo.').
  obtiene(antorcha).
  opcion('Entrar a la cueva', cueva).

escena(cueva).
  requiere(antorcha).
  texto('Iluminas la cueva y descubres un antiguo cofre dorado.').
  final('El tesoro del bosque').
```

</div>

<div align="center">

### 📚 Referencia de instrucciones

</div>

<table align="center">
<tr>
<th>Instrucción</th>
<th>Descripción</th>
</tr>
<tr>
<td align="center"><code>escena(id).</code></td>
<td>Declara una nueva escena (identificador en minúsculas sin tildes).</td>
</tr>
<tr>
<td align="center"><code>texto('...').</code></td>
<td>Texto narrativo mostrado al jugador en esa escena.</td>
</tr>
<tr>
<td align="center"><code>obtiene(objeto).</code></td>
<td>Añade un objeto al inventario al entrar en la escena.</td>
</tr>
<tr>
<td align="center"><code>requiere(objeto).</code></td>
<td>Bloquea las opciones hacia esta escena hasta poseer el objeto.</td>
</tr>
<tr>
<td align="center"><code>opcion('Etiqueta', destino).</code></td>
<td>Crea un botón de decisión hacia la escena <code>destino</code>.</td>
</tr>
<tr>
<td align="center"><code>final('Título').</code></td>
<td>Marca la escena como un final válido de la historia.</td>
</tr>
</table>

<div align="center">

---

## 📂 Estructura del Repositorio

</div>

<div align="left">

```text
Logic-Tale/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml            # 🚀 Despliegue automático de web/ en GitHub Pages
├── api/
│   ├── src/
│   │   ├── parser.pl                   # 🔤 Parser DCG y base de conocimiento dinámica
│   │   ├── verifier.pl                 # 🧠 Verificador lógico en espacio de estados
│   │   ├── engine.pl                   # 🎮 Motor de juego, inventario y pistas BFS
│   │   ├── catalog.pl                  # 📚 Catálogo automático de stories/*.story
│   │   └── server.pl                   # 🌐 Servidor HTTP/JSON nativo con CORS
│   ├── test/
│   │   └── story_tests.plt             # 🧪 12 pruebas unitarias con library(plunit)
│   ├── Dockerfile                      # 🐳 Contenedor Docker (api/ + stories/)
│   └── main.pl                         # 🚪 Punto de entrada (swipl api/main.pl)
├── stories/                            # 📖 Colección de historias válidas y demos con errores
│   ├── misterio-expreso-de-medianoche.story
│   ├── aventura-mapa-calavera-roja.story
│   ├── scifi-estacion-kepler-9.story
│   ├── cyberpunk-neon-y-deuda.story
│   ├── horror-la-casa-de-los-valdes.story
│   ├── horror-la-casa-rota.story          # ❌ Demo con errores intencionales
│   ├── romance-cartas-bajo-la-lluvia.story
│   ├── romance-cartas-rotas.story      # ❌ Demo con errores intencionales
│   ├── comedia-el-peor-primer-dia.story
│   ├── post-apocalipsis-ultimo-refugio.story
│   ├── valid-adventure.story
│   └── broken-adventure.story
├── web/                                # 💻 Interfaz web (React + TS + Tailwind v4 + React Flow)
├── .dockerignore
├── .gitignore
└── README.md
```

</div>

<div align="center">

---

## 🚀 Instalación y Ejecución Local

### 📋 Requisitos previos

</div>

<table align="center">
<tr>
<th>Herramienta</th>
<th>Versión</th>
</tr>
<tr>
<td align="center">🐍 <b>SWI-Prolog</b></td>
<td align="center">v9.0+ / v11.1+</td>
</tr>
<tr>
<td align="center">🟩 <b>Node.js</b></td>
<td align="center">v18+</td>
</tr>
<tr>
<td align="center">📦 <b>npm</b></td>
<td align="center">incluido con Node.js</td>
</tr>
</table>

<div align="center">

### 1️⃣ Iniciar la API en SWI-Prolog

Desde la raíz del repositorio:

</div>

<div align="left">

```bash
swipl api/main.pl
```

</div>

<div align="center">

> 🌐 El servidor quedará escuchando en **`http://localhost:8080`**

### 2️⃣ Iniciar la Interfaz Web (Modo Desarrollo)

En otra terminal:

</div>

<div align="left">

```bash
cd web
npm install
npm run dev
```

</div>

<div align="center">

> 🌐 Abre **`http://localhost:5173`** en tu navegador.

### 3️⃣ Modo Unificado desde SWI-Prolog

Puedes compilar la interfaz web para que el propio servidor HTTP nativo de SWI-Prolog sirva tanto la API como la web desde un único puerto:

</div>

<div align="left">

```bash
cd web
npm run build
```

</div>

<div align="center">

Con `swipl api/main.pl` activo, abre **`http://localhost:8080/historias/`** 🎉

---

## 🧪 Pruebas Unitarias

Para ejecutar las **12 pruebas unitarias** sobre el parser, el verificador lógico, el motor de juego (incluyendo pistas) y el catálogo:

</div>

<div align="left">

```bash
swipl -g run_tests -t halt api/test/story_tests.plt
```

</div>

<div align="center">

> ✅ Utiliza la librería **`library(plunit)`** de SWI-Prolog.

---

**Proyecto Final de _Programación Declarativa_**

| 👤 Estudiante | 🎓 Grupo |
| :---: | :---: |
| **Diana Martinez Almanza** | **C-312** |

---

⭐ *Si este proyecto te resultó útil, ¡dale una estrella!* ⭐

</div>