# Pianotes 🎹

Aplicación web interactiva que conecta un piano eléctrico mediante **Web MIDI API** para visualizar notas en tiempo real sobre un gran pentagrama (Clave de Sol y Clave de Fa) y servir como plataforma de aprendizaje y práctica de notación musical.

---

## 📚 Documentación Técnica

Se ha elaborado un análisis exhaustivo de la base de código y una especificación formal para la corrección de errores y el roadmap del proyecto:

1. **[01. Hallazgos y Planificación](file:///home/ling/pianotes/docs/01-hallazgos-y-planificacion.md):**
   - Diagnóstico detallado de los errores de escala y desalineación en el eje Y.
   - Comparación visual del estado actual vs. la partitura de referencia ([`ref.png`](file:///home/ling/pianotes/ref.png)).
   - Evaluación del manejo de Web MIDI y renderizado SVG.
   - Plan de arquitectura modular.

2. **[02. Especificación Técnica y Roadmap](file:///home/ling/pianotes/docs/02-especificacion-tecnica-y-roadmap.md):**
   - Sistema de coordenadas y matemáticas de alineación definitiva ($10\text{px}$ por paso diatónico constante).
   - Trazado vectorial SVG de la Llave (*Brace*) y barra de sistema basado en [`ref.png`](file:///home/ling/pianotes/ref.png).
   - Glifos vectoriales nativos para Clave de Sol y Clave de Fa.
   - Algoritmo universal de líneas adicionales (*ledger lines*) y plicas (*stems*).
   - Roadmap en 4 fases hacia la app de aprendizaje (Modo Flashcard / Sight-reading y Práctica de piezas).

---

## 🚀 Inicio Rápido (Desarrollo)

Para ejecutar el frontend en modo desarrollo:

```bash
cd frontend
pnpm install # o npm install
pnpm dev     # Inicia el servidor de desarrollo Vite
```

Para compilar para producción:

```bash
cd frontend
pnpm build
```
