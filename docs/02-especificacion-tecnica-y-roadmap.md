# 02. Especificación Técnica de Correcciones y Roadmap del Proyecto

> **Proyecto:** Pianotes  
> **Tipo de Documento:** Especificación Técnica de Implementación y Hoja de Ruta  
> **Fecha:** Noviembre 2026  
> **Estado:** Propuesta Formal para Implementación

---

## 1. Alcance de la Especificación

Este documento define:
1. La **especificación matemática y geométrica** para corregir la alineación de notas en el gran pentagrama.
2. El **diseño vectorial SVG** de la llave de piano (*brace*), la barra de sistema (*system barline*) y las claves musicales tomando como referencia [`ref.png`](file:///home/ling/pianotes/ref.png).
3. Las reglas de renderizado para **cabezas de nota, plicas (*stems*), líneas adicionales y alteraciones**.
4. La **arquitectura modular** recomendada para el frontend.
5. El **roadmap evolutivo** para transformar Pianotes en una aplicación de práctica y aprendizaje musical.

---

## 2. Sistema de Coordenadas y Geometría del Gran Pentagrama

### 2.1. Parámetros Canónicos

Para obtener una proporción visual nítida y fiel a una partitura impresa, se adopta un sistema de coordenadas canónico:

```
+-------------------------------------------------------------------------+
| viewBox = "0 0 800 360"                                                 |
|                                                                         |
|  [x=80..95]     [x=105]           [x=120..160]         [x=400]          |
|  LLAVE (BRACE)  BARRA DE SISTEMA  CLAVES (SOL/FA)      NOTAS DINÁMICAS  |
|                                                                         |
|                 +--------------------------------------------- (y=40)   |
|                 |                                              Fa5      |
|                 |   PENTAGRAMA SUPERIOR (CLAVE DE SOL)                  |
|                 |   5 líneas espaciadas cada 20px              (y=120)  |
|                 +--------------------------------------------- Mi4      |
|                 |                                                       |
|                 |   ESPACIO INTERPENTAGRAMA (80px)                      |
|                 |   Do central (C4): y=140 (Sol) ó y=180 (Fa)           |
|                 |                                                       |
|                 +--------------------------------------------- (y=200)  |
|                 |                                              La3      |
|                 |   PENTAGRAMA INFERIOR (CLAVE DE FA)                   |
|                 |   5 líneas espaciadas cada 20px              (y=280)  |
|                 +--------------------------------------------- Sol2     |
+-------------------------------------------------------------------------+
```

| Parámetro | Valor | Descripción |
| :--- | :--- | :--- |
| `viewBox` | `0 0 800 360` | Área de trabajo SVG con margen superior e inferior para líneas adicionales. |
| `startX` | `105` | Posición horizontal donde inician las 5 líneas de ambos pentagramas. |
| `endX` | `760` | Posición horizontal donde finalizan las líneas. |
| `lineSpacing` ($S$) | `20px` | Distancia vertical constante entre dos líneas adyacentes de un pentagrama. |
| `stepY` ($\frac{S}{2}$) | `10px` | Desplazamiento vertical por cada paso diatónico (medio espacio). |
| **Líneas Clave de Sol** | `[40, 60, 80, 100, 120]` | Corresponden respectivamente a **Fa5, Re5, Si4, Sol4, Mi4**. |
| **Líneas Clave de Fa** | `[200, 220, 240, 260, 280]` | Corresponden respectivamente a **La3, Fa3, Re3, Si2, Sol2**. |
| **Separación Interpentagrama** | `80px` ($200 - 120$) | Equivalente a exactamente **4 espacios completos** ($4 \times 20\text{px}$), proporción estándar en partituras de piano. |

---

### 2.2. Modelo Matemático de Asignación y Altura $Y$

#### 2.2.1. Determinación de Pentagrama (Split Point)
En la práctica de teclado estándar sin especificación de mano, el punto de división canónico es **Do central (C4 / MIDI 60)**:
- **Pentagrama Superior (Clave de Sol):** Notas con $\text{MIDI} \ge 60$ ($\ge \text{C4}$).
- **Pentagrama Inferior (Clave de Fa):** Notas con $\text{MIDI} < 60$ ($< \text{C4}$).

> *Nota de diseño:* La arquitectura permitirá en el futuro asignar notas manualmente a mano izquierda/derecha independientemente del pitch.

#### 2.2.2. Ecuación de Altura Diatónica
Cada nota diatónica tiene un índice continuo absoluto $D = \text{octava} \times 7 + \text{pasoEnOctava}$ donde `C`=0, `D`=1, `E`=2, `F`=3, `G`=4, `A`=5, `B`=6.

1. **Para notas en Clave de Sol ($\ge \text{C4}$):**
   - Referencia: **Mi4 (E4)** tiene índice diatónico $D_{\text{ref}} = 37$ y su línea base está en $y_{\text{ref}} = 120$.
   $$y = 120 - (D - 37) \times 10$$
   - *Verificación:*
     - **Do4 (C4, $D=35$):** $y = 120 - (35 - 37) \times 10 = 120 + 20 = \mathbf{140\text{px}}$ (primera línea adicional inferior).
     - **Re4 (D4, $D=36$):** $y = 120 - (36 - 37) \times 10 = 120 + 10 = \mathbf{130\text{px}}$ (espacio infralínea de Sol).
     - **Mi4 (E4, $D=37$):** $y = 120 - 0 = \mathbf{120\text{px}}$ (primera línea de Sol).
     - **Sol4 (G4, $D=39$):** $y = 120 - 20 = \mathbf{100\text{px}}$ (segunda línea de Sol).
     - **Fa5 (F5, $D=45$):** $y = 120 - 80 = \mathbf{40\text{px}}$ (quinta línea de Sol).
     - **La5 (A5, $D=47$):** $y = 120 - 100 = \mathbf{20\text{px}}$ (primera línea adicional superior).

2. **Para notas en Clave de Fa ($< \text{C4}$):**
   - Referencia: **La3 (A3)** tiene índice diatónico $D_{\text{ref}} = 33$ y su línea base está en $y_{\text{ref}} = 200$.
   $$y = 200 + (33 - D) \times 10$$
   - *Verificación:*
     - **Si3 (B3, $D=34$):** $y = 200 + (33 - 34) \times 10 = \mathbf{190\text{px}}$ (espacio supralínea de Fa).
     - **La3 (A3, $D=33$):** $y = 200 + 0 = \mathbf{200\text{px}}$ (quinta línea de Fa).
     - **Fa3 (F3, $D=31$):** $y = 200 + 20 = \mathbf{220\text{px}}$ (cuarta línea de Fa).
     - **Sol2 (G2, $D=25$):** $y = 200 + 80 = \mathbf{280\text{px}}$ (primera línea de Fa).
     - **Mi2 (E2, $D=23$):** $y = 200 + 100 = \mathbf{300\text{px}}$ (primera línea adicional inferior).

> [!IMPORTANT]
> Con esta fórmula, **cada paso diatónico mide exactamente 10px en cualquier registro**. Se elimina por completo el salto anómalo de 20px detectado en el análisis de la base de código.

---

### 2.3. Algoritmo Universal de Líneas Adicionales (*Ledger Lines*)

Una nota requiere líneas adicionales si se encuentra fuera de las 5 líneas de su pentagrama correspondiente. Las líneas adicionales se trazan exclusivamente en las alturas pares (múltiplos de 20px correspondientes a líneas):

1. **En Clave de Sol:**
   - Si $y \ge 140$: se generan líneas en $140, 160, \dots$ hasta $y$. (Ej: C4 genera línea en $y=140$).
   - Si $y \le 20$: se generan líneas en $20, 0, \dots$ hasta $y$. (Ej: A5 genera línea en $y=20$).
2. **En Clave de Fa:**
   - Si $y \le 180$: se generan líneas en $180, 160, \dots$ hasta $y$.
   - Si $y \ge 300$: se generan líneas en $300, 320, \dots$ hasta $y$. (Ej: E2 genera línea en $y=300$).

*Propiedades gráficas de la línea adicional:*
- Longitud: $34\text{px}$ (centrada en la nota: de $x - 17$ a $x + 17$).
- Grosor: $2.2\text{px}$ (idéntico o ligeramente mayor al de las líneas principales).

---

## 3. Especificación Gráfica: Elementos Inspirados en `ref.png`

### 3.1. Llave de Piano (*Brace*) y Barra de Sistema

En [`ref.png`](file:///home/ling/pianotes/ref.png), el gran pentagrama abre a la izquierda con dos elementos coordinados:
1. **Barra de Sistema (*System Start Barline*):** Una línea vertical recta de $3\text{px}$ a $4\text{px}$ de grosor que conecta la línea superior de Sol ($y=40$) con la línea inferior de Fa ($y=280$) en $x = 105$.
2. **Llave (*Grand Staff Brace*):** Un trazado caligráfico que abraza verticalmente el sistema desde $y=40$ hasta $y=280$, con centro en $y=160$.

#### Geometría del Path de la Llave
El diseño debe contemplar:
- Vértice superior: curva elegante terminada en gancho hacia la derecha en $(x=103, y=40)$.
- Vientre superior ensanchado: curvándose suavemente hacia la izquierda con grosor caligráfico de hasta $10\text{px}$.
- Cúspide central (*spine/point*): punta fina orientada hacia la izquierda en $(x=76, y=160)$.
- Vientre inferior ensanchado: simétrico al superior.
- Vértice inferior: curva terminada en gancho hacia la derecha en $(x=103, y=280)$.

```xml
<!-- Trazado vectorial canónico de la Llave -->
<path class="staff-brace" d="
  M 103,40
  C 99,40 85,55 83,100
  C 82,130 75,153 73,160
  C 75,167 82,190 83,220
  C 85,265 99,280 103,280
  C 101,280 93,264 91,220
  C 89,186 83,168 81,162
  L 78,160
  L 81,158
  C 83,152 89,134 91,100
  C 93,56 101,40 103,40
  Z
" fill="currentColor" />
```

---

### 3.2. Claves Musicales (Sol y Fa) en Vectores Nativos

Para erradicar la dependencia de fuentes del sistema operativo y garantizar alineación sub-píxel, se integran las claves como elementos `<path>` SVG estandarizados:

1. **Clave de Sol:**
   - Ubicación: $x = 120$.
   - Altura calibrada para que el espiral interior cierre concéntricamente sobre la 2ª línea ($y=100$).
2. **Clave de Fa:**
   - Ubicación: $x = 120$.
   - Altura calibrada para que el punto inicial y la curvatura principal nazcan sobre la 4ª línea ($y=220$) y los dos puntos característicos queden situados en los espacios 3º ($y=210$) y 4º ($y=230$).

---

### 3.3. Cabeza de Nota, Plicas (*Stems*) y Alteraciones

#### 3.3.1. Cabeza de Nota
- Elemento SVG: `<ellipse>` o `<path>` elíptico.
- Radio en $X$: $11\text{px}$, Radio en $Y$: $7.5\text{px}$.
- Rotación: $-22^\circ$ centrada en $(x, y)$.

#### 3.3.2. Plicas (*Stems*)
Las plicas dan la apariencia auténtica de partitura según [`ref.png`](file:///home/ling/pianotes/ref.png):
- **Longitud:** $65\text{px}$ (aproximadamente 3.25 espacios de pentagrama).
- **Grosor:** $2\text{px}$.
- **Regla de Orientación (3ª línea):**
  - En Clave de Sol: Si la nota está por debajo de Si4 ($y > 80$), la plica va **hacia arriba** por el lado derecho ($x + 10$, de $y$ a $y - 65$). Si la nota está en o sobre Si4 ($y \le 80$), la plica va **hacia abajo** por el lado izquierdo ($x - 10$, de $y$ a $y + 65$).
  - En Clave de Fa: Si la nota está por debajo de Re3 ($y > 240$), plica **hacia arriba** por la derecha. Si está en o sobre Re3 ($y \le 240$), plica **hacia abajo** por la izquierda.

#### 3.3.3. Alteraciones (*Accidentals*)
- Soporte para Sostenido (`♯`) y Bemol (`♭`) mediante paths vectoriales definidos en `<defs>` y referenciados con `<use>`.
- Ubicación: $x_{\text{nota}} - 24\text{px}$, centradas verticalmente en el valor $y$ de la nota.

---

## 4. Arquitectura de Software Propuesta

Para desacoplar el monolito actual y preparar Pianotes para las fases de aprendizaje, se dividirá el código en la siguiente estructura modular:

```
frontend/src/
├── main.js                     # Punto de entrada / Orquestador de la aplicación
├── config/
│   └── constants.js            # Dimensiones de pentagrama, notas diatónicas, split points
├── midi/
│   ├── midi-manager.js         # Wrapper de Web MIDI API (conexión, reconexión, Note On/Off)
│   └── midi-events.js          # Event target / bus de eventos desacoplado
├── notation/
│   ├── pitch-calculator.js     # Matemáticas diatónicas, cálculo de Y, detección de clave
│   └── note-model.js           # Clase Note (pitch, accidental, octave, ledgerLines, stemDirection)
├── renderer/
│   ├── svg-elements.js         # Factorías SVG (líneas, elipses, paths)
│   ├── staff-renderer.js       # Renderizado del pentagrama estático (llave, líneas, claves)
│   └── note-renderer.js        # Renderizado reactivo de la capa de notas activas
└── styles/
    ├── staff.css               # Estilos SVG de la partitura (blanco/negro clásico o tema oscuro)
    └── app.css                 # Interfaz de usuario general
```

### Optimización del Renderizado (Separación por Capas)
En el SVG se definirán dos grupos principales:
```html
<svg id="piano-staff" viewBox="0 0 800 360">
  <defs>...</defs>
  <!-- Capa 1: Estática (se dibuja una sola vez al iniciar) -->
  <g id="static-staff-layer"></g>
  <!-- Capa 2: Dinámica (se actualiza selectivamente ante eventos MIDI) -->
  <g id="dynamic-notes-layer"></g>
</svg>
```
Con este esquema, presionar o soltar una tecla modifica únicamente los nodos dentro de `<g id="dynamic-notes-layer">`, garantizando 60 FPS y cero parpadeo (*DOM thrashing*).

---

## 5. Roadmap de Implementación (Fases del Proyecto)

```mermaid
flowchart LR
    Fase1["Fase 1: Corrección Geométrica y SVG"] --> Fase2["Fase 2: Arquitectura Modular"]
    Fase2 --> Fase3["Fase 3: Entrenador de Lectura (Flashcards)"]
    Fase3 --> Fase4["Fase 4: Práctica con Partituras"]
```

### Fase 1: Corrección Geométrica y Fidelidad Visual (Inmediata)
- [ ] Aplicar el nuevo sistema de coordenadas `viewBox="0 0 800 360"`.
- [ ] Corregir la fórmula de cálculo de altura $Y$ y resolver el problema de escala de 10px.
- [ ] Incorporar la llave de piano caligráfica (*brace*) y la barra de sistema basadas en `ref.png`.
- [ ] Reemplazar las fuentes de texto Unicode por paths SVG para clave de Sol y clave de Fa.
- [ ] Implementar el generador de líneas adicionales y plicas (*stems*).
- [ ] Ajustar la paleta visual para dar opción de estilo partitura clásica (tinta negra sobre fondo marfil/blanco o modo oscuro refinado).

### Fase 2: Refactorización y Arquitectura Modular
- [ ] Separar `main.js` en los módulos `midi/`, `notation/` y `renderer/`.
- [ ] Implementar la separación en capas DOM estática y dinámica.
- [ ] Mejorar la tolerancia a fallos del módulo MIDI (desconexión en caliente, soporte multicanal).

### Fase 3: Entrenador de Lectura a Primera Vista (*Sight-Reading Trainer*)
- [ ] **Modo Flashcard Interactivo:**
  - La aplicación muestra una nota objetivo al azar en el pentagrama.
  - El usuario toca la nota correspondiente en su piano.
  - Feedback visual inmediato (verde para acierto, rojo para error con indicación de la nota pulsada).
  - Medición del tiempo de reacción (latencia en milisegundos).
- [ ] **Selector de Dificultad / Progresión:**
  - Nivel 1: Clave de Sol (5 notas iniciales Do4 a Sol4).
  - Nivel 2: Clave de Sol completa (Do4 a Sol5).
  - Nivel 3: Clave de Fa completa (Do3 a Do4).
  - Nivel 4: Gran Pentagrama completo con Do central.
  - Nivel 5: Notas con alteraciones (sostenidos y bemoles) y líneas adicionales extremas.

### Fase 4: Práctica de Piezas y Ejercicios Estructurados
- [ ] Parser de partituras sencillas (formato JSON estructurado o subconjunto MusicXML).
- [ ] Cursor móvil de seguimiento que avanza compás a compás únicamente cuando el estudiante toca la nota correcta (*wait-for-note mode*).
- [ ] Metrónomo visual y sonoro sincronizado.
- [ ] Historial de práctica y panel de estadísticas de progreso.

---

## 6. Criterios de Aceptación para la Fase 1

| Prueba / Escenario | Resultado Esperado |
| :--- | :--- |
| **Pulsación de C4 (Do central / MIDI 60)** | La nota se sitúa exactamente en $y=140$ con una línea adicional horizontal de $34\text{px}$ atravesando la cabeza de nota. |
| **Pulsación de E4 (Mi4 / MIDI 64)** | La nota se sitúa centrada sobre la primera línea del pentagrama de Sol ($y=120$), sin líneas adicionales. |
| **Pulsación de G4 (Sol4 / MIDI 67)** | La nota se sitúa centrada sobre la segunda línea del pentagrama de Sol ($y=100$), exactamente en el espiral de la clave de Sol. |
| **Pulsación de A3 (La3 / MIDI 57)** | La nota se sitúa centrada sobre la quinta línea del pentagrama de Fa ($y=200$). |
| **Pulsación de B3 (Si3 / MIDI 59)** | La nota se sitúa en el espacio superior del pentagrama de Fa ($y=190$), sin líneas adicionales. |
| **Pulsación de F3 (Fa3 / MIDI 53)** | La nota se sitúa sobre la cuarta línea de Fa ($y=220$), centrada entre los dos puntos de la clave de Fa. |
| **Visualización de la Llave** | La llave de piano abraza de forma simétrica ambos pentagramas (de $y=40$ a $y=280$), con su pico central alineado en $y=160$, idéntica en estética a `ref.png`. |
| **Presencia de Plicas** | Las notas muestran plicas verticales hacia arriba o hacia abajo respetando la regla de la 3ª línea. |
