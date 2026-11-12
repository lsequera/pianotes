/**
 * Emulador de Teclado MIDI usando el teclado del ordenador (PC Keyboard)
 * Mapeo estilo estándar DAW (Ableton / Logic / GarageBand)
 * Incluye soporte para clics en el teclado virtual en pantalla
 */

// Intervalos en semitonos a partir de la tónica de la octava base
export const KEY_CODE_MAP = {
  // Teclas blancas octava base
  'KeyA': 0,   // C
  'KeyS': 2,   // D
  'KeyD': 4,   // E
  'KeyF': 5,   // F
  'KeyG': 7,   // G
  'KeyH': 9,   // A
  'KeyJ': 11,  // B
  
  // Teclas negras octava base
  'KeyW': 1,   // C#
  'KeyE': 3,   // D#
  'KeyT': 6,   // F#
  'KeyY': 8,   // G#
  'KeyU': 10,  // A#

  // Siguiente octava
  'KeyK': 12,  // C (octava + 1)
  'KeyO': 13,  // C# (octava + 1)
  'KeyL': 14,  // D (octava + 1)
  'KeyP': 15,  // D# (octava + 1)
  'Semicolon': 16, // E (octava + 1)
};

export class ComputerKeyboardMIDI {
  constructor({ onNoteOn, onNoteOff, onOctaveChange }) {
    this.onNoteOn = onNoteOn;
    this.onNoteOff = onNoteOff;
    this.onOctaveChange = onOctaveChange;

    // Octava base por defecto: 4 (Do central C4 = 60)
    this.baseOctave = 4;
    this.pressedKeys = new Map(); // code -> midiNote
    this.enabled = true;

    this.bindEvents();
    this.bindVirtualKeys();
  }

  get baseMidiPitch() {
    return (this.baseOctave + 1) * 12;
  }

  setOctave(octave) {
    if (octave < 1 || octave > 7) return;
    this.baseOctave = octave;
    if (this.onOctaveChange) {
      this.onOctaveChange(this.baseOctave);
    }
  }

  octaveDown() {
    this.setOctave(this.baseOctave - 1);
  }

  octaveUp() {
    this.setOctave(this.baseOctave + 1);
  }

  highlightVirtualKey(code, active) {
    // Buscar elemento con data-key correspondiente
    const keyLetter = code.replace('Key', '');
    const selector = code === 'Semicolon' ? '[data-key=";"]' : `[data-key="${keyLetter}"]`;
    const el = document.querySelector(selector);
    if (el) {
      if (active) {
        el.classList.add('key-pressed');
      } else {
        el.classList.remove('key-pressed');
      }
    }
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;

      // Evitar capturar si el usuario está escribiendo en campos editables
      if (e.target.tagName === 'INPUT' || (e.target.tagName === 'TEXTAREA' && !e.target.readOnly)) {
        return;
      }

      // Cambio de octava con teclas Z y X
      if (e.code === 'KeyZ') {
        this.octaveDown();
        return;
      }
      if (e.code === 'KeyX') {
        this.octaveUp();
        return;
      }

      // Evitar auto-repetición del SO
      if (e.repeat || this.pressedKeys.has(e.code)) {
        return;
      }

      if (KEY_CODE_MAP.hasOwnProperty(e.code)) {
        e.preventDefault();
        const semitoneOffset = KEY_CODE_MAP[e.code];
        const midiNote = this.baseMidiPitch + semitoneOffset;

        this.pressedKeys.set(e.code, midiNote);
        this.highlightVirtualKey(e.code, true);

        if (this.onNoteOn) {
          this.onNoteOn(midiNote, 100, 'Teclado PC');
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!this.enabled) return;

      if (this.pressedKeys.has(e.code)) {
        e.preventDefault();
        const midiNote = this.pressedKeys.get(e.code);
        this.pressedKeys.delete(e.code);
        this.highlightVirtualKey(e.code, false);

        if (this.onNoteOff) {
          this.onNoteOff(midiNote, 'Teclado PC');
        }
      }
    });

    // Liberar notas en caso de pérdida de foco
    window.addEventListener('blur', () => {
      this.releaseAll();
    });
  }

  bindVirtualKeys() {
    const virtualKeys = document.querySelectorAll('.key-item');
    virtualKeys.forEach(el => {
      const keyLetter = el.getAttribute('data-key');
      const code = keyLetter === ';' ? 'Semicolon' : `Key${keyLetter}`;

      if (KEY_CODE_MAP.hasOwnProperty(code)) {
        // Soporte mouse/touch
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (this.pressedKeys.has(code)) return;
          const midiNote = this.baseMidiPitch + KEY_CODE_MAP[code];
          this.pressedKeys.set(code, midiNote);
          this.highlightVirtualKey(code, true);
          if (this.onNoteOn) this.onNoteOn(midiNote, 100, 'Teclado Virtual');
        });

        const release = (e) => {
          if (this.pressedKeys.has(code)) {
            e.preventDefault();
            const midiNote = this.pressedKeys.get(code);
            this.pressedKeys.delete(code);
            this.highlightVirtualKey(code, false);
            if (this.onNoteOff) this.onNoteOff(midiNote, 'Teclado Virtual');
          }
        };

        el.addEventListener('pointerup', release);
        el.addEventListener('pointerleave', release);
        el.addEventListener('pointercancel', release);
      }
    });
  }

  releaseAll() {
    for (const [code, midiNote] of this.pressedKeys.entries()) {
      this.highlightVirtualKey(code, false);
      if (this.onNoteOff) {
        this.onNoteOff(midiNote, 'Teclado PC');
      }
    }
    this.pressedKeys.clear();
  }
}
