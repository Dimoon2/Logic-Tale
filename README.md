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

</div>

---

## ✨ Características Principales

<table>
<tr>
<td width="50%" valign="top">

### 🎮 Modo Historia & Motor de Juego
- **Catálogo dinámico** por géneros desde `stories/*.story`
- **Atmósferas visuales** y tipografía editorial según el género
- Inventario visual con **emojis inteligentes**
- Botón **Deshacer paso** y barra de progreso
- **Lumi (Prolog AI):** hasta **3 pistas por partida** calculadas en espacio de estados

</td>
<td width="50%" valign="top">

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
<td width="50%" valign="top">

### 🕸️ Mapa Visual Interactivo
- Grafo dirigido con **React Flow + Dagre**
- Enrutamiento limpio (`smoothstep`), zoom y minimapa
- Nodos arrastrables y resaltado de la escena actual
- Inspector completo al hacer clic en nodos o flechas

</td>
<td width="50%" valign="top">

### 📝 Modo Crear & Mini-Lenguaje
- Editor redimensionable con **resaltado de sintaxis**
- **Importar y exportar** guiones (`.story`)
- Ventana modal de **Instrucciones y Sintaxis**
- Parser basado en **DCGs** con error exacto por línea
- **Modo oscuro** por defecto y diseño responsive

</td>
</tr>
</table>

---

## 🏗️ Arquitectura del Sistema

> Arquitectura **desacoplada de tres capas** para máxima modularidad.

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

### 🔍 Detalle de los módulos lógicos

| Módulo | Responsabilidad |
| :--- | :--- |
| **`parser.pl`** | Analizador sintáctico basado en **DCGs** (*scannerless parsing*). Traduce el texto del guion a hechos dinámicos (`assertz/1`, `retractall/1`) con localización exacta de errores por número de línea. |
| **`verifier.pl`** | Explorador en espacio de estados `(EscenaActual, InventarioOrdenado)` con poda de ciclos, corte (`!`), negación por fallo (`\+`) y predicados de segundo orden (`findall/3`). Calcula anomalías, métricas de salud y rutas mínimas. |
| **`engine.pl`** | Motor de juego puro que evalúa la escena actual, actualiza el inventario, valida transiciones y calcula pistas en tiempo real (`compute_hint/3`) mediante BFS desde el estado actual. |
| **`catalog.pl`** | Escanea automáticamente la carpeta `stories/` en UTF-8, extrae título, género y descripción desde las cabeceras y ordena el catálogo de historias. |

---

## 🛡️ Capacidades del Verificador Lógico

Antes de iniciar la partida, Prolog analiza formalmente toda la trama y reporta:

| # | Análisis | Descripción |
| :-: | :--- | :--- |
| 1️⃣ | 🚫 **Escenas inalcanzables** | Escenas declaradas a las que nunca se puede llegar desde `inicio` (incluyendo el motivo si falta algún objeto). |
| 2️⃣ | 🏁 **Finales imposibles** | Escenas finales que exigen un objeto que nunca se entrega o carecen de ruta válida. |
| 3️⃣ | 🕳️ **Callejones sin salida** | Escenas sin opciones que no fueron marcadas como `final`. |
| 4️⃣ | 🔁 **Bucles inevitables** | Ciclos donde el jugador queda atrapado sin posibilidad de alcanzar ningún final. |
| 5️⃣ | 🔗 **Referencias rotas** | Opciones que apuntan a escenas no declaradas en el guion. |
| 6️⃣ | 🎒 **Auditoría de objetos y salud** | Detecta objetos otorgados sin uso, objetos requeridos inexistentes, advertencias narrativas y calcula una **puntuación de salud (0–100)**. |
| 7️⃣ | 🗺️ **Rutas de solución** | Secuencia paso a paso **más corta** desde `inicio` hasta cada final válido. |

---

## 📖 Sintaxis del Mini-Lenguaje

> Todas las instrucciones terminan en punto (`.`). La escena inicial obligatoria es `inicio`. Se admiten comentarios con `%`.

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

### 📚 Referencia de instrucciones

| Instrucción | Descripción |
| :--- | :--- |
| `escena(id).` | Declara una nueva escena (identificador en minúsculas sin tildes). |
| `texto('...').` | Texto narrativo mostrado al jugador en esa escena. |
| `obtiene(objeto).` | Añade un objeto al inventario al entrar en la escena. |
| `requiere(objeto).` | Bloquea las opciones hacia esta escena hasta poseer el objeto. |
| `opcion('Etiqueta', destino).` | Crea un botón de decisión hacia la escena `destino`. |
| `final('Título').` | Marca la escena como un final válido de la historia. |

---

## 📂 Estructura del Repositorio


```
Logic-Tale/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml              # 🚀 Despliegue 
├── api/
│   ├── src/
│   │   ├── parser.pl                     # 🔤 Parser 
│   │   ├── verifier.pl                   # 🧠 Verificador 
│   │   ├── engine.pl                     # 🎮 Motor de juego
│   │   ├── catalog.pl                    # 📚 Catálogo 
│   │   └── server.pl                     # 🌐 Servidor 
│   ├── tests/
│   │   ├── run_all_tests.pl              # 🧪 Orquestador de las 5 suites (33 pruebas)
│   │   ├── parser_tests.plt              # Pruebas unitarias del parser DCG
│   │   ├── verifier_tests.plt            # Pruebas unitarias del verificador lógico
│   │   ├── engine_tests.plt              # Pruebas unitarias del motor y pistas
│   │   ├── catalog_tests.plt             # Regresión sobre todas las historias reales
│   │   └── server_tests.plt              # Integración HTTP/JSON contra server.pl
│   ├── Dockerfile                        # 🐳 Contenedor
│   └── main.pl                           # 🚪 Punto de entrada
├── stories/                              # 📖 Historias jugables y demos 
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
│   └── broken-adventure.story          # ❌ Demo con errores intencionales
├── web/                                  # 💻 Interfaz web (React + TS + Tailwind v4 + React Flow)
│   ├── public/
│   │   └── favicon.svg                   # 💜 Favicon de Lumi 
│   ├── src/
│   │   ├── components/
│   │   │   ├── StoryMode.tsx             # Modo Historia 
│   │   │   ├── SlimeMascot.tsx           # Slime Lumi
│   │   │   ├── ScriptEditor.tsx          # Editor 
│   │   │   ├── SyntaxDrawer.tsx          # Modal (Instrucciones y Sintaxis)
│   │   │   ├── PlayPanel.tsx             # Simulador de partida en Modo Crear
│   │   │   ├── VisualMap.tsx             # Grafo interactivo 
│   │   │   └── AuditPanel.tsx            # Reporte de anomalías, salud lógica y rutas
│   │   ├── services/
│   │   │   └── api.ts                    # Cliente HTTP
│   │   ├── types/
│   │   │   └── story.ts                  # Contratos TypeScript de la API Prolog
│   │   ├── utils/
│   │   │   └── visuals.ts                # Atmósferas por género y emojis de inventario
│   │   ├── data/
│   │   │   └── presets.ts                # Respaldo local de guiones
│   │   ├── App.tsx
│   │   └── index.css
│   └── vite.config.ts
├── .dockerignore
├── .gitignore
└── README.md
```

## 🚀 Instalación y Ejecución Local

### 📋 Requisitos previos

| Herramienta | Versión |
| :--- | :--- |
| 🐍 **SWI-Prolog** | v9.0+ / v11.1+ |
| 🟩 **Node.js** | v18+ |
| 📦 **npm** | incluido con Node.js |

### 1️⃣ Iniciar la API en SWI-Prolog

Desde la raíz del repositorio:

```bash
swipl api/main.pl
```

> 🌐 El servidor quedará escuchando en **`http://localhost:8080`**

### 2️⃣ Iniciar la Interfaz Web (Modo Desarrollo)

En otra terminal:

```bash
cd web
npm install
npm run dev
```

> 🌐 Abre **`http://localhost:5173`** en tu navegador.

### 3️⃣ Modo Unificado desde SWI-Prolog

Puedes compilar la interfaz web para que el propio servidor HTTP nativo de SWI-Prolog sirva tanto la API como la web desde un único puerto:

```bash
cd web
npm run build
```

Con `swipl api/main.pl` activo, abre **`http://localhost:8080/historias/`** 🎉

---
## 🧪 Pruebas Automatizadas

El proyecto cuenta con **33 pruebas automatizadas** implementadas con **`library(plunit)`** de SWI-Prolog, organizadas de forma modular en `api/tests/`:

| Suite | Archivo | Qué valida | Pruebas |
| :--- | :--- | :--- | :---: |
| **Parser DCG** | `parser_tests.plt` | Gramática DCG, comillas/escapes, UTF-8, errores por línea y limpieza dinámica | 11 |
| **Verificador Lógico** | `verifier_tests.plt` | Las 4 anomalías, cortes verdes, estadísticas de salud y metapredicado `bfs_find_path/4` | 9 |
| **Motor de Juego** | `engine_tests.plt` | Inventario sin duplicados, bloqueos por requisitos y pistas inteligentes (`compute_hint/3`) | 6 |
| **Catálogo `.story`** | `catalog_tests.plt` | Regresión automática sobre **todas** las historias reales de `stories/` | 2 |
| **Servidor HTTP/JSON** | `server_tests.plt` | Integración end-to-end contra `server.pl` (todos los endpoints y cabeceras CORS) | 5 |

### Ejecutar toda la batería (33 pruebas)

Desde la raíz del repositorio:

```bash
swipl -g run_tests -t halt api/tests/run_all_tests.pl
```

También puedes ejecutar una suite individual si lo deseas, por ejemplo:

```bash
swipl -g run_tests -t halt api/tests/verifier_tests.plt
```

> ✅ Utiliza la librería **`library(plunit)`** de SWI-Prolog.
---

<div align="center">

**Proyecto Final de _Programación Declarativa_**

| 👤 Estudiante | 🎓 Grupo |
| :---: | :---: |
| **Diana Martinez Almanza** | **C-312** |

---

⭐ *Si este proyecto te resultó útil, ¡dale una estrella!* ⭐

</div>

