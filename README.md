<<<<<<< HEAD
# 🎭 Logic Tale
### Estudio Web de Historias Interactivas con Verificador Lógico de Tramas

<div align="center">

![SWI-Prolog](https://img.shields.io/badge/SWI--Prolog-9.0%2B-1f4e79?style=for-the-badge&logo=prolog&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Mermaid](https://img.shields.io/badge/Mermaid.js-FF3670?style=for-the-badge&logo=mermaid&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)


**Una aplicación web de ficción ramificada respaldada por un motor declarativo en SWI-Prolog.**

Escribe guiones en un mini-lenguaje declarativo, juega con inventario y decisiones condicionadas, visualiza el grafo de la trama con Mermaid.js y ejecuta un **Verificador Lógico de Tramas** que detecta errores antes de jugar.

https://dimoon2.github.io/Logic-Tale/

</div>

---

## ✨ Características Principales

<table>
<tr>
<td width="50%" valign="top">

### 🎮 Motor de Juego
- Inventario de objetos dinámico
- Decisiones condicionadas por requisitos
- Múltiples finales válidos
- Estado `(Escena, Inventario)` persistente

</td>
<td width="50%" valign="top">

### 🧠 Verificador Lógico
- Detección de escenas inalcanzables
- Finales imposibles
- Callejones sin salida
- Bucles inevitables
- Referencias rotas
- **Rutas de solución óptimas**

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🕸️ Visualización
- Grafo dirigido automático
- Renderizado con **Mermaid.js**
- Exploración visual de la trama

</td>
<td width="50%" valign="top">

### 📝 Mini-Lenguaje
- Basado en **DCGs** de Prolog
- Errores localizados por línea
- Comentarios con `%`

</td>
</tr>
</table>

---

## 🏗️ Arquitectura del Sistema

> Arquitectura **desacoplada de tres capas** para máxima modularidad.

```text
┌─────────────────────────────────────────────────────────────┐
│  🎨 CAPA DE PRESENTACIÓN  (web/)                            │
│  React · TypeScript · Tailwind CSS · Mermaid.js             │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / JSON
┌──────────────────────────▼──────────────────────────────────┐
│  🌐 CAPA DE COMUNICACIÓN  (api/src/server.pl)               │
│  API REST nativa de SWI-Prolog · CORS                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  🧠 CAPA LÓGICA  (api/src/)                                  │
│  ├── parser.pl     DCGs → hechos dinámicos                  │
│  ├── verifier.pl   Exploración en espacio de estados        │
│  └── engine.pl     Motor de juego e inventario              │
└─────────────────────────────────────────────────────────────┘
```

### 🔍 Detalle de los módulos lógicos

| Módulo | Responsabilidad |
| :--- | :--- |
| **`parser.pl`** | Analizador sintáctico basado en **DCGs**. Traduce el texto del guion a hechos dinámicos en memoria (`assertz/1`, `retractall/1`) con localización exacta de errores por número de línea. |
| **`verifier.pl`** | Explorador en espacio de estados `(EscenaActual, Inventario)` con poda de ciclos, corte (`!`), negación por fallo (`\+`) y predicados de segundo orden (`findall/3`). |
| **`engine.pl`** | Motor de juego que evalúa la escena actual, actualiza el inventario y habilita o bloquea opciones según los objetos requeridos. |

---

## 🛡️ Capacidades del Verificador Lógico

Antes de iniciar la partida, Prolog analiza formalmente toda la trama y reporta:

| # | Anomalía detectada | Descripción |
| :-: | :--- | :--- |
| 1️⃣ | 🚫 **Escenas inalcanzables** | Escenas declaradas a las que nunca se puede llegar desde `inicio`. |
| 2️⃣ | 🏁 **Finales imposibles** | Escenas finales que exigen un objeto que nunca se entrega o carecen de ruta válida. |
| 3️⃣ | 🕳️ **Callejones sin salida** | Escenas sin opciones que no fueron marcadas como `final`. |
| 4️⃣ | 🔁 **Bucles inevitables** | Ciclos donde el jugador queda atrapado sin posibilidad de alcanzar ningún final. |
| 5️⃣ | 🔗 **Referencias rotas** | Opciones que apuntan a escenas no declaradas. |
| 6️⃣ | 🗺️ **Rutas de solución** | Secuencia paso a paso **más corta** desde `inicio` hasta cada final válido. |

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
| `escena(id).` | Declara una nueva escena (identificador en minúsculas). |
| `texto('...').` | Texto narrativo mostrado al jugador en esa escena. |
| `obtiene(objeto).` | Añade un objeto al inventario al entrar en la escena. |
| `requiere(objeto).` | Bloquea las opciones hacia esta escena hasta poseer el objeto. |
| `opcion('Etiqueta', destino).` | Crea un botón de decisión hacia la escena `destino`. |
| `final('Título').` | Marca la escena como un final válido de la historia. |

---

## 📂 Estructura del Repositorio

```text
Logic-Tale/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml      # 🚀 Despliegue automático de web/ en GitHub Pages
├── api/
│   ├── src/
│   │   ├── parser.pl             # 🔤 Parser DCG y base de conocimiento dinámica
│   │   ├── verifier.pl           # 🧠 Verificador lógico en espacio de estados
│   │   ├── engine.pl             # 🎮 Motor de juego e inventario
│   │   └── server.pl             # 🌐 Servidor HTTP/JSON nativo con CORS
│   ├── tests/
│   │   └── story_tests.plt       # 🧪 Pruebas unitarias con library(plunit)
│   ├── Dockerfile                # 🐳 Contenedor Docker para despliegue de la API
│   └── main.pl                   # 🚪 Punto de entrada (swipl api/main.pl)
├── stories/
│   ├── valid-adventure.story     # ✅ Historia completa y jugable (2 finales)
│   └── broken-adventure.story    # ❌ Historia con errores lógicos intencionales
├── web/                          # 💻 Interfaz web (React + TS + Tailwind + Mermaid)
├── .dockerignore
├── .gitignore
└── README.md
```

---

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

## 🧪 Pruebas Unitarias

Para ejecutar la suite de pruebas sobre el parser, el verificador lógico y el motor de juego:

```bash
swipl -g run_tests -t halt api/tests/story_tests.plt
```

> ✅ Utiliza la librería **`library(plunit)`** de SWI-Prolog.

## 🌍 Despliegue

<table>
<tr>
<td width="50%" valign="top">

### 🐳 API (`api/`)

Preparada para desplegarse mediante **Docker** (`api/Dockerfile`, imagen oficial `swipl:stable`) en plataformas como **Render**, leyendo automáticamente la variable de entorno `PORT`.

</td>
<td width="50%" valign="top">

### 🌐 Web (`web/`)

Preparada para desplegarse automáticamente en **GitHub Pages** mediante `.github/workflows/deploy-pages.yml` usando la variable de repositorio `VITE_API_URL`.

</td>
</tr>
</table>

---


<div align="center">

**Proyecto Final de _Programación Declarativa_**

| 👤 Estudiante | 🎓 Grupo |
| :---: | :---: |
| **Diana Martinez Almanza** | **C-312** |

---

⭐ *Si este proyecto te resultó útil, ¡dale una estrella!* ⭐

</div>