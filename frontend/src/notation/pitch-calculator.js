import { STAFF_CONFIG, DIATONIC_STEPS, IS_ACCIDENTAL, NOTE_NAMES } from '../config/constants.js';

/**
 * Obtiene el nombre estándar de la nota con octava científica (ej: "C4", "F#3")
 */
export function getNoteName(midiNote) {
  const octave = Math.floor(midiNote / 12) - 1;
  const noteName = NOTE_NAMES[midiNote % 12];
  return `${noteName}${octave}`;
}

/**
 * Calcula la información diatónica y de representación musical para una nota MIDI
 * @param {number} midiNote - Número MIDI (0-127)
 * @returns {Object} Información completa de posición, clave, líneas adicionales y plica
 */
export function calculateNoteLayout(midiNote) {
  const octave = Math.floor(midiNote / 12);
  const noteInOctave = midiNote % 12;
  const diatonicInOctave = DIATONIC_STEPS[noteInOctave];
  const isAccidental = IS_ACCIDENTAL[noteInOctave];
  
  // Índice diatónico continuo absoluto (C4/Do central midi 60 -> octave=5, diatonicInOctave=0 -> 35)
  const diatonicIndex = octave * 7 + diatonicInOctave;
  
  // Determinación de Clave (Sol para >= C4, Fa para < C4)
  const clef = midiNote >= STAFF_CONFIG.splitPointMidi ? 'treble' : 'bass';
  
  let y = 140;
  const ledgerLines = [];
  let stemDirection = 'up'; // 'up' o 'down'
  
  if (clef === 'treble') {
    // Referencia: Mi4 (E4, diatonicIndex 37) en y = 120
    y = STAFF_CONFIG.trebleE4Y - (diatonicIndex - 37) * STAFF_CONFIG.stepY;
    
    // Regla de plica (3ª línea = Si4 en y = 80)
    // Si la nota está por debajo de la 3ª línea (y > 80), plica arriba; si está en o arriba (y <= 80), plica abajo
    stemDirection = y > STAFF_CONFIG.trebleCenterLineY ? 'up' : 'down';
    
    // Líneas adicionales inferiores (Do central y notas más graves en clave de sol)
    if (y >= 140) {
      for (let ly = 140; ly <= y; ly += 20) {
        ledgerLines.push(ly);
      }
    }
    // Líneas adicionales superiores (La5 en y=20 y más agudas)
    if (y <= 20) {
      for (let ly = 20; ly >= y; ly -= 20) {
        ledgerLines.push(ly);
      }
    }
  } else {
    // Referencia: La3 (A3, diatonicIndex 33) en y = 200
    y = STAFF_CONFIG.bassA3Y + (33 - diatonicIndex) * STAFF_CONFIG.stepY;
    
    // Regla de plica (3ª línea = Re3 en y = 240)
    stemDirection = y > STAFF_CONFIG.bassCenterLineY ? 'up' : 'down';
    
    // Líneas adicionales superiores (Do central y notas agudas en clave de fa si se tocara en Fa)
    if (y <= 180) {
      for (let ly = 180; ly >= y; ly -= 20) {
        ledgerLines.push(ly);
      }
    }
    // Líneas adicionales inferiores (Mi2 en y=300 y más graves)
    if (y >= 300) {
      for (let ly = 300; ly <= y; ly += 20) {
        ledgerLines.push(ly);
      }
    }
  }
  
  return {
    midiNote,
    name: getNoteName(midiNote),
    diatonicIndex,
    isAccidental,
    clef,
    y,
    ledgerLines,
    stemDirection
  };
}
