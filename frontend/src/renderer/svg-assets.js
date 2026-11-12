/**
 * Assets vectoriales SVG nativos para notación musical clásica
 * Basados en el estándar internacional SMuFL (Bravura de Steinberg)
 * Coincidentes con la partitura de referencia ref.png
 */

/**
 * Path de la Llave de Gran Pentagrama (Piano Brace) oficial SMuFL (U+E000)
 * Dimensiones originales: viewBox="0 -1001 70 1002"
 * Punta central en x=0, y=-500; extremos superior e inferior en x=70
 */
export const SMUFL_BRACE_PATH = 'M0-500c24 37 37 65 37 103 0 67-35 146-35 222 0 54 18 127 59 174 3 4 10 0 8-5-24-39-32-85-32-125 0-81 32-154 32-223 0-50-13-98-53-146 39-47 53-95 53-145 0-69-32-143-32-223 0-41 7-86 31-125 3-6-5-10-8-6-41 48-58 120-58 175 0 76 35 155 35 222 0 38-13 65-37 102z';

/**
 * Path oficial de la Clave de Sol (gClef - SMuFL U+E050)
 * Origen (0, 0) calibrado sobre la 2ª línea del pentagrama (G4)
 */
export const SMUFL_GCLEF_PATH = 'M376-415c-2-12 0-13 6-19 16-15 37-36 56-57 84-92 134-211 134-324 0-87-24-173-65-233-15-22-41-50-52-50-14 0-45 26-65 48-74 82-98 207-98 311 0 58 7 123 14 164 2 12 3 14-9 24-64 53-133 114-185 178-69 86-112 179-112 286 0 174 119 339 364 339 23 0 49-2 69-6 11-2 13-3 15 9 12 67 27 154 27 201 0 148-100 166-159 166-54 0-80-16-80-29 0-7 9-10 32-17 31-9 67-36 67-94 0-55-35-102-96-102-67 0-107 53-107 115 0 65 39 163 190 163 67 0 197-30 197-200 0-57-18-152-29-214-2-12-1-11 13-17 101-40 168-125 168-238 0-128-94-241-241-241-26 0-26 0-29-18zm94-528c33 0 60 27 60 82 0 69-33 133-111 211-16 16-40 39-63 59-7 6-11 5-13-8-4-26-6-60-6-92 0-156 72-252 133-252zm-109 681c3 19 3 18-15 24-88 30-145 109-145 194 0 90 47 154 115 177 8 3 20 6 27 6 8 0 12-5 12-11 0-7-8-10-15-13-42-18-72-61-72-107 0-57 39-100 100-117 16-4 18-3 20 8l50 298c2 11 1 11-14 14-16 3-36 5-56 5-175 0-288-97-288-236 0-59 10-138 93-232 60-67 106-104 153-142 10-8 12-7 14 4zm69 159c-2-12-1-15 11-14 81 7 148 75 148 163 0 63-38 114-94 142-12 6-14 6-16-6z';

/**
 * Path oficial de la Clave de Fa (fClef - SMuFL U+E062)
 * Origen (0, 0) calibrado sobre la 4ª línea del pentagrama (F3), incluye los dos puntos reglamentarios
 */
export const SMUFL_FCLEF_PATH = 'M252-262c-174 0-252 127-252 223 0 80 42 149 123 149 63 0 106-44 106-106 0-64-47-104-96-104-27 0-37 7-50 7s-16-8-16-18c0-40 60-113 162-113 106 0 152 104 152 261 0 103-22 223-84 319-60 93-163 178-287 249-9 5-15 10-15 18 0 6 4 12 13 12 5 0 11-2 17-5 133-65 261-141 367-255 87-94 139-216 139-347 0-174-106-290-279-290zm377 82c-31 0-55 24-55 55s24 55 55 55 55-24 55-55-24-55-55-55zm1 251c-31 0-54 23-54 54s23 54 54 54 54-23 54-54-23-54-54-54z';

/**
 * Path oficial del Sostenido (Sharp ♯ - SMuFL U+E262)
 */
export const SMUFL_SHARP_PATH = 'M237-118c7-3 12-11 12-17v-71c0-5-3-8-7-8-2 0-3 0-5 1 0 0-20 8-25 9-7 0-14-5-14-13v-122c0-6-6-11-14-11-10 0-16 5-16 11v130c-1 10-4 23-13 29-12 7-46 21-63 25-9 0-12-12-12-20v-120c0-6-7-11-14-11-10 0-16 5-16 11v135c0 14-6 24-12 27s-26 11-26 11c-7 2-12 10-12 16v71c0 6 3 9 8 9 1 0 3-1 4-1 0 0 15-6 22-10 1 0 2-1 3-1 7 0 13 10 13 18v99c0 11-5 20-11 23-6 2-27 11-27 11-7 2-12 10-12 16v71c0 6 3 9 8 9 1 0 3-1 4-1 0 0 14-6 23-9 1-1 2-1 3-1 7 0 12 11 12 16v123c0 6 6 11 13 11 10 0 17-5 17-11v-139c0-13 5-20 10-22l61-25c1 0 3-1 4-1 8 0 13 12 13 18v125c0 6 6 11 13 11 11 0 17-5 17-11v-142c0-8 4-20 11-23s28-11 28-11c7-3 12-11 12-17v-71c0-5-3-8-7-8-2 0-3 0-5 1l-26 10c-6 0-13-6-13-18v-93c0-7 5-26 13-29zm-69 163c-6 20-53 40-76 40-6 0-11-2-12-5-2-4-3-26-3-50 0-31 1-66 3-74 2-17 48-38 73-38 7 0 13 2 15 6 2 5 4 30 4 57s-2 55-4 64z';

/**
 * Path oficial del Bemol (Flat ♭ - SMuFL U+E260)
 */
export const SMUFL_FLAT_PATH = 'M12 170c3 4 6 5 9 5s6-2 6-2c30-17 54-44 79-61 89-62 120-123 120-169 0-57-44-93-90-96-7 0-14 1-21 3-11 3-23 7-34 14-6 5-17 14-22 14-2 0-3 0-5-1-7-3-11-10-11-17 1-22 7-262 7-282 0-11-9-17-19-17-14 0-30 10-31 28 0 0 4 571 12 581zm35-89c0 0-3-60-3-100 0-16 1-28 2-32 4-12 30-34 44-42 9-5 18-7 26-7 10 0 19 4 25 11 10 11 16 28 16 47 0 18-5 39-17 60-13 24-42 56-72 75-4 2-7 3-10 3-9 0-11-10-11-15z';

/**
 * Crea la Llave de Piano caligráfica (Brace) conectando de y=40 a y=280
 * @param {number} barX - Posición X de la barra de sistema (por defecto 105)
 * @param {number} topY - Posición Y de la línea superior (40)
 * @param {number} botY - Posición Y de la línea inferior (280)
 * @param {number} gap - Separación horizontal entre la llave y la barra vertical (por defecto 4px)
 */
export function createGrandStaffBrace(barX = 105, topY = 40, botY = 280, gap = 4) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'grand-staff-brace');

  const height = (botY - topY) + 2; // ~242px
  const scaleY = height / 1002;
  const braceWidth = 19; // Ancho visual de la llave
  const scaleX = braceWidth / 70;
  
  // Trasladamos a la izquierda restando braceWidth y el gap de separación
  const translateX = barX - braceWidth - gap;
  const translateY = botY + 1;

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SMUFL_BRACE_PATH);
  path.setAttribute('transform', `translate(${translateX}, ${translateY}) scale(${scaleX}, ${scaleY})`);
  path.setAttribute('class', 'piano-brace');
  path.setAttribute('fill', 'currentColor');

  g.appendChild(path);
  return g;
}

/**
 * Crea la Clave de Sol vectorial calibrada
 * @param {number} x - Posición X de colocación (ej. 122)
 * @param {number} line2Y - Posición Y de la 2ª línea (G4 = 100)
 * @param {number} scale - Factor de escala de tamaño (por defecto 0.067)
 */
export function createTrebleClefSVG(x = 122, line2Y = 100, scale = 0.067) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'clef-symbol treble-clef');
  
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SMUFL_GCLEF_PATH);
  // Al ubicar en line2Y, el origen (0, 0) de Bravura coincide exactamente con la línea de Sol
  path.setAttribute('transform', `translate(${x}, ${line2Y}) scale(${scale})`);
  path.setAttribute('fill', 'currentColor');
  
  g.appendChild(path);
  return g;
}

/**
 * Crea la Clave de Fa vectorial calibrada
 * @param {number} x - Posición X de colocación (ej. 122)
 * @param {number} line4Y - Posición Y de la 4ª línea (F3 = 220)
 * @param {number} scale - Factor de escala de tamaño (por defecto 0.067)
 */
export function createBassClefSVG(x = 122, line4Y = 220, scale = 0.067) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'clef-symbol bass-clef');
  
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SMUFL_FCLEF_PATH);
  // Al ubicar en line4Y, el origen (0, 0) y los dos puntos de Bravura coinciden exactamente sobre la línea de Fa
  path.setAttribute('transform', `translate(${x}, ${line4Y}) scale(${scale})`);
  path.setAttribute('fill', 'currentColor');
  
  g.appendChild(path);
  return g;
}

/**
 * Crea el glifo vectorial de Sostenido (Sharp ♯)
 */
export function createSharpSVG(x, y) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'note-accidental accidental-sharp');
  
  const scale = 0.052;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SMUFL_SHARP_PATH);
  path.setAttribute('transform', `translate(${x}, ${y}) scale(${scale})`);
  path.setAttribute('fill', 'currentColor');
  
  g.appendChild(path);
  return g;
}

/**
 * Crea el glifo vectorial de Bemol (Flat ♭)
 */
export function createFlatSVG(x, y) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'note-accidental accidental-flat');
  
  const scale = 0.052;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', SMUFL_FLAT_PATH);
  path.setAttribute('transform', `translate(${x}, ${y}) scale(${scale})`);
  path.setAttribute('fill', 'currentColor');
  
  g.appendChild(path);
  return g;
}
