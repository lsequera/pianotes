# 01. Análisis de la Base de Código y Planificación del Proyecto

> **Proyecto:** Pianotes  
> **Fecha de Análisis:** Noviembre 2026  
> **Objetivo:** Aplicación interactiva de notación musical conectada a piano eléctrico mediante Web MIDI API, con proyección a plataforma de aprendizaje de lectura y práctica musical.

---

## 1. Resumen Ejecutivo

Pianotes nació como un prototipo (MVP) para capturar eventos de entrada desde un teclado o piano eléctrico a través de la interfaz **Web MIDI API** y proyectar las notas pulsadas en tiempo real sobre un gran pentagrama (clave de Sol y clave de Fa) generado mediante SVG.

Actualmente, el proyecto cuenta con una implementación funcional preliminar que detecta dispositivos MIDI y procesa eventos `Note On` / `Note Off`. No obstante, la experiencia visual y la precisión notacional presentan fallas estructurales:
1. **Desalineación geométrica de notas:** Se detectó una inconsistencia matemática en el cálculo del eje Y, especialmente evidente entre el pentagrama de Sol y el de Fa (zona del Do central C4 y notas adyacentes).
2. **Deficiencias en la representación gráfica tradicional:** La llave de piano (*brace*) es un vector poligonal tosco que difiere notablemente del grabado musical tradicional observado en [`ref.png`](file:///home/ling/pianotes/ref.png). Las claves dependen de fuentes de texto Unicode en lugar de vectores exactos, y faltan elementos esenciales como plicas (*stems*), bemoles y líneas adicionales completas.
3. **Monolito sin capas:** Todo el comportamiento reside en un único archivo de script imperativo ([`frontend/src/main.js`](file:///home/ling/pianotes/frontend/src/main.js)), lo cual dificulta la incorporación de módulos pedagógicos, ejercicios y evaluación de lectura a primera vista (*sight-reading*).

---

## 2. Inventario de la Base de Código Actual

El repositorio está estructurado en torno a una aplicación web de una sola página (SPA) construida con Vite:

```
pianotes/
├── ref.png                     # Imagen de referencia (partitura real para piano)
├── docs/                       # Documentación técnica y especificaciones
│   ├── 01-hallazgos-y-planificacion.md
│   └── 02-especificacion-tecnica-y-roadmap.md
└── frontend/                   # Frontend Vite
    ├── index.html              # Estructura base HTML y contenedor SVG del pentagrama
    ├── package.json            # Dependencias (Vite ^8.0.12)
    ├── pnpm-lock.yaml          # Lockfile de dependencias
    └── src/
        ├── main.js             # Lógica completa (MIDI, cálculo diatónico y render SVG)
        └── style.css           # Estilos de la UI y del SVG
```

### Componentes Actuales y sus Responsabilidades

| Archivo | Responsabilidad Actual | Estado |
| :--- | :--- | :--- |
| [`frontend/index.html`](file:///home/ling/pianotes/frontend/index.html) | Contenedor `#app`, encabezado de estado, SVG `<svg id="piano-staff">` con `viewBox="0 0 800 300"` y `<textarea id="midi-log">`. | Básico y funcional. |
| [`frontend/src/main.js`](file:///home/ling/pianotes/frontend/src/main.js) | Inicialización de Web MIDI, manejadores de estado y mensajes, lógica de cálculo diatónico `getDiatonicInfo`, renderizado destructivo del SVG en cada nota. | Requiere refactorización profunda y corrección matemática. |
| [`frontend/src/style.css`](file:///home/ling/pianotes/frontend/src/style.css) | Estética oscura/neón (fondo `#242424`, notas `#00f0ff` con filtro `glow`), estilos de líneas y tipografía de claves (`Times New Roman`). | Debe adaptarse al estilo de partitura clásica según `ref.png`. |

---

## 3. Diagnóstico Técnico de Errores Críticos

### 3.1. Error de Escala Diatónica y Desalineación en el Eje Y

En la notación estándar, la distancia vertical entre dos notas diatónicas consecutivas (de una línea a su espacio adyacente) es constante y equivale a **medio espacio de pentagrama** ($\frac{1}{2}\text{ interlínea}$).

En el código actual ([`frontend/src/main.js#L29-L36`](file:///home/ling/pianotes/frontend/src/main.js#L29-L36)):
- La distancia entre líneas es de **20px**:
  - Clave de Sol (líneas 1 a 5): $y \in [110, 90, 70, 50, 30]$ (Mi4 a Fa5).
  - Clave de Fa (líneas 1 a 5): $y \in [270, 250, 230, 210, 190]$ (Sol2 a La3).
- Por lo tanto, el paso diatónico normal dentro de cada pentagrama es de **10px**.
- Sin embargo, la separación física entre la línea inferior de Sol ($y = 110$, Mi4) y la línea superior de Fa ($y = 190$, La3) es de **80px** ($190 - 110$).

#### El Problema Musical:
Entre La3 (línea 5 de Fa) y Mi4 (línea 1 de Sol) sólo existen **4 pasos diatónicos**:
1. La3 $\rightarrow$ Si3 (espacio superior de Fa)
2. Si3 $\rightarrow$ Do4 (línea adicional central / Do central)
3. Do4 $\rightarrow$ Re4 (espacio inferior de Sol)
4. Re4 $\rightarrow$ Mi4 (línea 1 de Sol)

En una escala de 10px por paso, 4 pasos diatónicos deberían ocupar exactamente **40px**. Al haber dejado **80px** de separación en el SVG, el código intentó "estirar" artificialmente las notas intermedias:

```javascript
// frontend/src/main.js líneas 107-122:
if (diatonicIndex >= 37) {
  y = 110 - (diatonicIndex - 37) * 10;
} else if (diatonicIndex === 36) { // Re4 (D4)
  y = 130;  // ¡Salto de 20px desde Mi4 (110)!
} else if (diatonicIndex === 35) { // Do4 central (C4)
  y = 150;  // ¡Salto de 20px desde Re4 (130)!
} else if (diatonicIndex === 34) { // Si3 (B3)
  y = 170;  // ¡Salto de 20px desde Do4 (150)!
} else {
  y = 190 + (33 - diatonicIndex) * 10; // La3 está en 190 (¡Salto de 20px desde Si3!)
}
```

#### Consecuencias del Error:
1. **Distorsión visual severa:** Las notas Re4, Do4 y Si3 se representan con una separación del doble (20px por nota) que las notas dentro de los pentagramas (10px por nota).
2. **Líneas adicionales flotantes y descentradas:** La línea adicional del Do central en $y = 150$ queda a 40px de la línea de Mi4 y a 40px de la línea de La3, en lugar de estar a la distancia reglamentaria de 20px (un espacio completo de pentagrama) respecto a las líneas adyacentes.

---

### 3.2. Fragilidad en el Dibujo de Líneas Adicionales (*Ledger Lines*)

El algoritmo actual para líneas adicionales ([`frontend/src/main.js#L125-L145`](file:///home/ling/pianotes/frontend/src/main.js#L125-L145)) presenta tres fallas:
1. **Lógica fija y cableada:** Únicamente inserta la línea en $y = 150$ para `diatonicIndex === 35` (Do central). Si se toca Si3 o Re4 con necesidad de línea adicional según la clave, no se generan.
2. **Condiciones de contorno defectuosas:** Los bucles para agudos (`y <= 10`) y graves (`y >= 290`) asumen que las líneas adicionales coinciden con múltiplos de 20 con respecto al origen arbitrario 150 (`Math.abs(150 - curY) % 20 === 0`). Esto produce que notas agudas extremas o graves intermedias omitan líneas adicionales o las ubiquen en alturas incorrectas.
3. **Pérdida de contexto horizontal:** Se almacenan únicamente coordenadas $Y$ en un `Set` global (`ledgerLinesToDraw`), forzando que todas las líneas adicionales se dibujen centradas en una única coordenada $X=400$, lo cual impide la representación simultánea de acordes o notas con diferente desplazamiento horizontal.

---

### 3.3. Inconsistencia Tipográfica en Claves Musicales (Sol y Fa)

Actualmente, las claves se dibujan como texto SVG:
```javascript
trebleClef.textContent = '𝄞'; // Unicode U+1D11E
bassClef.textContent = '𝄢';   // Unicode U+1D122
```
Con la regla CSS:
```css
.clef {
  font-family: 'Times New Roman', Times, serif;
  font-size: 100px;
}
```

#### Problemas Identificados:
1. **Falta de soporte y baselines inconsistentes:** En entornos Linux o navegadores móviles, `Times New Roman` no está instalada de manera nativa. El sistema utiliza fuentes de reserva (*fallbacks*) como DejaVu o Liberation, cuyos glifos musicales suelen faltar o tener alturas de caja tipográfica (*bounding boxes*) completamente diferentes.
2. **Falta de precisión milimétrica:** La clave de Sol debe tener su espiral interna exactamente centrada en la **2ª línea** (Sol4, $y=90$), y la clave de Fa debe tener sus dos puntos situados a ambos lados de la **4ª línea** (Fa3, $y=210$). Con texto SVG esto es incontrolable; se requiere el uso de **paths vectoriales SVG nativos**.

---

### 3.4. Comparativa Visual: Estado Actual vs. Partitura de Referencia (`ref.png`)

Al examinar detalladamente [`ref.png`](file:///home/ling/pianotes/ref.png), se aprecian las siguientes diferencias fundamentales:

| Elemento | Partitura de Referencia ([`ref.png`](file:///home/ling/pianotes/ref.png)) | Implementación Actual en Pianotes |
| :--- | :--- | :--- |
| **Llave (*Brace*)** | Curva caligráfica elegante y simétrica, con vientres engrosados en las curvas superior e inferior, y una cúspide o punta fina central hacia la izquierda. Se une con gracia a los pentagramas. | Path SVG con curvas toscas, sin variación de grosor y desproporcionado verticalmente ([`main.js#L67-L80`](file:///home/ling/pianotes/frontend/src/main.js#L67-L80)). |
| **Barra de inicio de sistema** | Línea vertical gruesa (*system start barline*) que conecta la línea 5 del pentagrama superior con la línea 1 del inferior, colocada inmediatamente a la derecha de la llave. | Hay dos líneas delgadas desconectadas y sin la jerarquía de grosor que exige la notación de piano. |
| **Plicas (*Stems*)** | Todas las notas con duración determinada poseen plica dirigida hacia arriba (por la derecha) o hacia abajo (por la izquierda) siguiendo la regla de la 3ª línea. | Ausentes. Las notas son sólo elipses flotantes. |
| **Cabezas de nota** | Elipses sólidas con inclinación tradicional (~20° a 25°), en negro sobre blanco o en monocromo nítido. | Elipses con estilo "neón" cian brillante `#00f0ff` con filtro de desenfoque `blur`, alejadas del aspecto de partitura clásica. |
| **Alteraciones** | Sostenidos (`♯`) y bemoles (`♭`) con proporciones y grosor tipográfico tipificados en el grabado musical (SMuFL). | Carácter de texto plano `♯` fijado con posición manual; no admite bemoles (`♭`). |

---

### 3.5. Ciclo de Renderizado Ineficiente (DOM Thrashing)

En cada evento MIDI recibido, la función `renderStaff()` ejecuta:
```javascript
svgEl.innerHTML = '';
if (defs) svgEl.appendChild(defs);
// Redibuja todas las líneas, llave, claves y notas desde cero...
```
Esto provoca:
- Destrucción y recreación continua del árbol DOM SVG a cada pulsación y liberación de tecla.
- Pérdida de transiciones CSS fluidas para animaciones de pulsación/relajación.
- Dificultad para mantener elementos estáticos en capas separadas (`<g id="staff-layer">`, `<g id="notes-layer">`, etc.).

---

## 4. Planificación Estratégica de la Solución

Para evolucionar Pianotes desde un logger visual de notas hacia una **aplicación de lectura y práctica musical**, se propone una arquitectura modular escalonada:

```mermaid
flowchart TD
    subgraph Hardware_Input["Capa de Entrada (Hardware)"]
        MIDI[Dispositivo MIDI USB / Bluetooth] --> WebMIDI[Web MIDI Adapter]
        VirtualPiano[Teclado Virtual / Pantalla] --> WebMIDI
    end

    subgraph Core_Domain["Capa de Dominio Musical"]
        WebMIDI --> NoteEventBus[Bus de Eventos de Notas]
        NoteEventBus --> MusicTheory[Motor de Teoría Musical: Diatónica, Enarmonía, Claves]
        MusicTheory --> LayoutEngine[Motor de Posicionamiento y Espaciado]
    end

    subgraph Presentation_Layer["Capa de Renderizado Visual"]
        LayoutEngine --> SVGStatic[Capa Estática: Llave, Barras, Pentagramas, Claves SVG]
        LayoutEngine --> SVGDynamic[Capa Dinámica: Notas activas, Plicas, Alteraciones, Líneas Adicionales]
    end

    subgraph Learning_Engine["Capa de Aprendizaje (Futura)"]
        ExerciseController[Controlador de Ejercicios / Flashcards] --> LayoutEngine
        NoteEventBus --> Evaluator[Evaluador de Aciertos y Latencia]
        Evaluator --> ProgressTracker[Métricas de Aprendizaje]
    end
```

---

## 5. Próximos Pasos Inmediatos

1. **Aprobar el Documento de Especificación Técnica:** Revisar [`docs/02-especificacion-tecnica-y-roadmap.md`](file:///home/ling/pianotes/docs/02-especificacion-tecnica-y-roadmap.md) para validar la solución matemática y gráfica propuesta.
2. **Corregir la Geometría y el Sistema de Coordenadas:** Establecer el sistema de coordenadas definitivo para clave de Sol, clave de Fa y el espacio interpentagrama para Do central.
3. **Reemplazar la Llave (*Brace*) y las Claves por Vectores SVG de Alta Precisión:** Utilizar el trazado derivado de `ref.png` y las normas tipográficas SMuFL.
4. **Desacoplar la Arquitectura:** Modularizar el código en componentes limpios antes de comenzar la implementación del motor de ejercicios.
