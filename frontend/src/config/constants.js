/**
 * Constantes y configuración canónica de Pianotes
 */

// Dimensiones geométricas del Pentagrama SVG
export const STAFF_CONFIG = {
  viewBox: '0 0 800 360',
  startX: 105,
  endX: 760,
  lineSpacing: 20,       // 20px entre líneas adyacentes
  stepY: 10,             // 10px por paso diatónico (medio espacio)
  
  // Líneas clave de Sol (Fa5, Re5, Si4, Sol4, Mi4)
  trebleLines: [40, 60, 80, 100, 120],
  trebleCenterLineY: 80, // Si4 (B4) - criterio de orientación de plicas
  
  // Líneas clave de Fa (La3, Fa3, Re3, Si2, Sol2)
  bassLines: [200, 220, 240, 260, 280],
  bassCenterLineY: 240,  // Re3 (D3) - criterio de orientación de plicas
  
  // Do central (C4) split point
  splitPointMidi: 60,    // >= 60 va a Clave de Sol, < 60 va a Clave de Fa
  
  // Altura base para notas
  trebleE4Y: 120,        // Mi4 (E4) base en Clave de Sol
  bassA3Y: 200,          // La3 (A3) base en Clave de Fa
  
  // Posición horizontal estándar de las notas tocadas
  defaultNoteX: 420,
  noteRadiusX: 11,
  noteRadiusY: 7.5,
  stemLength: 65,
  ledgerLineWidth: 36
};

// Pasos diatónicos por nota cromática en una octava (C, C#, D, D#, E, F, F#, G, G#, A, A#, B)
export const DIATONIC_STEPS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
export const IS_ACCIDENTAL = [false, true, false, true, false, false, true, false, true, false, true, false];
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
