import { STAFF_CONFIG } from '../config/constants.js';
import { calculateNoteLayout } from '../notation/pitch-calculator.js';
import { 
  createGrandStaffBrace, 
  createTrebleClefSVG, 
  createBassClefSVG, 
  createSharpSVG, 
  createFlatSVG 
} from './svg-assets.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Renderiza la estructura estática del Gran Pentagrama (se ejecuta una única vez)
 * @param {SVGSVGElement} svgEl - Elemento SVG contenedor
 */
export function initStaff(svgEl) {
  svgEl.innerHTML = '';
  svgEl.setAttribute('viewBox', STAFF_CONFIG.viewBox);

  // 1. Capa de defs y filtros
  const defs = document.createElementNS(SVG_NS, 'defs');
  defs.innerHTML = `
    <filter id="note-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0d6efd" flood-opacity="0.35" />
    </filter>
  `;
  svgEl.appendChild(defs);

  // 2. Capa Estática (Líneas, barra de sistema, llave caligráfica y claves)
  const staticLayer = document.createElementNS(SVG_NS, 'g');
  staticLayer.setAttribute('id', 'static-staff-layer');

  const { startX, endX, trebleLines, bassLines } = STAFF_CONFIG;

  // Líneas del pentagrama (Sol y Fa)
  const allLines = [...trebleLines, ...bassLines];
  allLines.forEach(y => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', startX);
    line.setAttribute('y1', y);
    line.setAttribute('x2', endX);
    line.setAttribute('y2', y);
    line.setAttribute('class', 'staff-line');
    staticLayer.appendChild(line);
  });

  // Barra de Sistema vertical gruesa en x=105 que une ambos pentagramas (y=40 a y=280)
  const systemBar = document.createElementNS(SVG_NS, 'line');
  systemBar.setAttribute('x1', startX);
  systemBar.setAttribute('y1', 40);
  systemBar.setAttribute('x2', startX);
  systemBar.setAttribute('y2', 280);
  systemBar.setAttribute('class', 'system-start-bar');
  staticLayer.appendChild(systemBar);

  // Barra vertical de cierre de sistema al final
  const endBar = document.createElementNS(SVG_NS, 'line');
  endBar.setAttribute('x1', endX);
  endBar.setAttribute('y1', 40);
  endBar.setAttribute('x2', endX);
  endBar.setAttribute('y2', 280);
  endBar.setAttribute('class', 'end-bar');
  staticLayer.appendChild(endBar);

  // Llave de Piano Caligráfica Oficial SMuFL (Brace) conectando de y=40 a y=280 con un ligero margen a la izquierda (gap=4px)
  const brace = createGrandStaffBrace(startX, 40, 280, 5);
  staticLayer.appendChild(brace);

  // Clave de Sol Oficial SMuFL calibrada en la 2ª línea (G4 = 100), escala 0.067
  const trebleClef = createTrebleClefSVG(startX + 16, 100, 0.078);
  staticLayer.appendChild(trebleClef);

  // Clave de Fa Oficial SMuFL calibrada en la 4ª línea (F3 = 220), escala 0.067
  const bassClef = createBassClefSVG(startX + 16, 220, 0.078);
  staticLayer.appendChild(bassClef);

  svgEl.appendChild(staticLayer);

  // 3. Capa Dinámica (para notas activas)
  const notesLayer = document.createElementNS(SVG_NS, 'g');
  notesLayer.setAttribute('id', 'dynamic-notes-layer');
  svgEl.appendChild(notesLayer);
}

/**
 * Actualiza la capa dinámica de notas activas sin redibujar el pentagrama estático
 * @param {SVGSVGElement} svgEl - Elemento SVG contenedor
 * @param {Set<number>} activeNotes - Set con números MIDI activos
 */
export function updateActiveNotes(svgEl, activeNotes) {
  const notesLayer = svgEl.querySelector('#dynamic-notes-layer');
  if (!notesLayer) return;

  notesLayer.innerHTML = '';
  if (activeNotes.size === 0) return;

  const notesArray = Array.from(activeNotes).sort((a, b) => a - b);
  
  notesArray.forEach((midiNote) => {
    const layout = calculateNoteLayout(midiNote);
    const noteX = STAFF_CONFIG.defaultNoteX;

    const noteGroup = document.createElementNS(SVG_NS, 'g');
    noteGroup.setAttribute('class', 'active-note-group');
    noteGroup.setAttribute('data-midi', midiNote);

    // 1. Líneas adicionales (Ledger Lines)
    layout.ledgerLines.forEach(ly => {
      const lLine = document.createElementNS(SVG_NS, 'line');
      const halfWidth = STAFF_CONFIG.ledgerLineWidth / 2;
      lLine.setAttribute('x1', noteX - halfWidth);
      lLine.setAttribute('y1', ly);
      lLine.setAttribute('x2', noteX + halfWidth);
      lLine.setAttribute('y2', ly);
      lLine.setAttribute('class', 'ledger-line');
      noteGroup.appendChild(lLine);
    });

    // 2. Plica (Stem)
    const stem = document.createElementNS(SVG_NS, 'line');
    const stemLength = STAFF_CONFIG.stemLength;
    if (layout.stemDirection === 'up') {
      const stemX = noteX + STAFF_CONFIG.noteRadiusX - 1.5;
      stem.setAttribute('x1', stemX);
      stem.setAttribute('y1', layout.y);
      stem.setAttribute('x2', stemX);
      stem.setAttribute('y2', layout.y - stemLength);
    } else {
      const stemX = noteX - STAFF_CONFIG.noteRadiusX + 1.5;
      stem.setAttribute('x1', stemX);
      stem.setAttribute('y1', layout.y);
      stem.setAttribute('x2', stemX);
      stem.setAttribute('y2', layout.y + stemLength);
    }
    stem.setAttribute('class', 'note-stem');
    noteGroup.appendChild(stem);

    // 3. Cabeza de nota (Elipse inclinada renderizada mediante transformación limpia)
    const headGroup = document.createElementNS(SVG_NS, 'g');
    headGroup.setAttribute('transform', `translate(${noteX}, ${layout.y}) rotate(-22)`);
    const noteHead = document.createElementNS(SVG_NS, 'ellipse');
    noteHead.setAttribute('cx', 0);
    noteHead.setAttribute('cy', 0);
    noteHead.setAttribute('rx', 10.5);
    noteHead.setAttribute('ry', 7.2);
    noteHead.setAttribute('class', 'note-head');
    headGroup.appendChild(noteHead);
    noteGroup.appendChild(headGroup);

    // 4. Alteración (Sostenido) si corresponde
    if (layout.isAccidental) {
      const sharp = createSharpSVG(noteX - 24, layout.y);
      noteGroup.appendChild(sharp);
    }

    // 5. Etiqueta con el nombre de la nota
    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', noteX);
    label.setAttribute('y', layout.stemDirection === 'up' ? layout.y - stemLength - 8 : layout.y + stemLength + 16);
    label.setAttribute('class', 'note-label');
    label.setAttribute('text-anchor', 'middle');
    label.textContent = layout.name;
    noteGroup.appendChild(label);

    notesLayer.appendChild(noteGroup);
  });
}
